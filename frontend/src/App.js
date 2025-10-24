import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from './config';
import './App.css';

function App() {
  const [account, setAccount] = useState(null);
  const [contract, setContract] = useState(null);
  const [provider, setProvider] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [winner, setWinner] = useState('');
  const [hasVoted, setHasVoted] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [newCandidateName, setNewCandidateName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [networkWarning, setNetworkWarning] = useState('');
  const [currentChainId, setCurrentChainId] = useState(null);

  // Initialize Web3 connection
  useEffect(() => {
    initializeWeb3();
  }, []);

  // Load data when contract is ready
  useEffect(() => {
    if (contract && account) {
      loadContractData();
    }
  }, [contract, account]);

  const initializeWeb3 = async () => {
    try {
      if (typeof window.ethereum !== 'undefined') {
        // Request account access
        await window.ethereum.request({ method: 'eth_requestAccounts' });
        
        const provider = new ethers.BrowserProvider(window.ethereum);
        const network = await provider.getNetwork();
        const chainId = network.chainId.toString();
        
        console.log("Connected to network:", network);
        console.log("Chain ID:", chainId);
        
        setCurrentChainId(chainId);
        
        // Check if we're on the correct network (Hardhat = 1337 or 31337)
        if (chainId !== "1337" && chainId !== "31337") {
          setNetworkWarning(`⚠️ Wrong Network! Connected to Chain ID: ${chainId}. Please switch MetaMask to Hardhat Local (Chain ID: 1337 or 31337)`);
          setError('Please switch to Hardhat Local network in MetaMask');
          return;
        } else {
          setNetworkWarning('');
          setError('');
        }
        
        const signer = await provider.getSigner();
        const address = await signer.getAddress();
        
        const contract = new ethers.Contract(
          CONTRACT_ADDRESS,
          CONTRACT_ABI,
          signer
        );

        setProvider(provider);
        setAccount(address);
        setContract(contract);

        // Listen for account changes
        window.ethereum.on('accountsChanged', (accounts) => {
          if (accounts.length > 0) {
            setAccount(accounts[0]);
            window.location.reload(); // Reload to reinitialize
          } else {
            setAccount(null);
          }
        });

        // Listen for network changes
        window.ethereum.on('chainChanged', (chainId) => {
          console.log("Network changed to:", chainId);
          window.location.reload(); // Reload page when network changes
        });
      } else {
        setError('Please install MetaMask to use this application');
      }
    } catch (err) {
      console.error('Error initializing Web3:', err);
      setError('Failed to initialize Web3: ' + err.message);
    }
  };

  const loadContractData = async () => {
    try {
      setLoading(true);
      
      // Get candidates
      console.log("contract:", contract);
      console.log("contract address:", CONTRACT_ADDRESS);
      console.log("contract target:", await contract.getAddress());
      
      // Use the provider from the contract/MetaMask, not a separate one
      const contractProvider = contract.runner.provider;
      const code = await contractProvider.getCode(CONTRACT_ADDRESS);
      console.log("contract code exists:", code !== "0x", "length:", code.length);
      
      const candidatesData = await contract.getCandidates();
      console.log("candidatesData:", candidatesData);
      
      // Map candidates with explicit index tracking
      const mappedCandidates = candidatesData.map((c, index) => {
        const candidate = {
          index: index,
          name: c.name,
          voteCount: c.voteCount.toString()
        };
        console.log(`Mapping candidate ${index}:`, candidate);
        return candidate;
      });
      
      console.log("Final mapped candidates:", mappedCandidates);
      setCandidates(mappedCandidates);

      // Get winner (if there are candidates)
      if (candidatesData.length > 0) {
        const winnerName = await contract.getWinner();
        setWinner(winnerName);
      }

      // Check if user has voted
      const voted = await contract.hasVoted(account);
      console.log('User has voted:', voted);
      setHasVoted(voted);

      // Check if user is owner
      const owner = await contract.owner();
      setIsOwner(owner.toLowerCase() === account.toLowerCase());

      setError('');
    } catch (err) {
      console.error('Error loading contract data:', err);
      setError('Failed to load contract data: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCandidate = async (e) => {
    e.preventDefault();
    if (!newCandidateName.trim()) {
      setError('Please enter a candidate name');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const tx = await contract.addCandidate(newCandidateName);
      await tx.wait();
      
      setNewCandidateName('');
      await loadContractData();
      alert('Candidate added successfully!');
    } catch (err) {
      console.error('Error adding candidate:', err);
      setError('Failed to add candidate: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (candidateIndex) => {
    try {
      setLoading(true);
      setError('');
      
      console.log(`Voting for candidate at index: ${candidateIndex}`);
      console.log(`Current candidates state:`, candidates);
      
      const tx = await contract.vote(candidateIndex);
      await tx.wait();
      
      await loadContractData();
      alert('Vote cast successfully!');
    } catch (err) {
      console.error('Error voting:', err);
      setError('Failed to vote: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    loadContractData();
  };

  if (!account) {
    return (
      <div className="App">
        <div className="container">
          <h1>🗳️ Voting DApp</h1>
          <div className="connect-wallet">
            <p>Please connect your wallet to continue</p>
            <button onClick={initializeWeb3} className="btn btn-primary">
              Connect Wallet
            </button>
            {error && <p className="error">{error}</p>}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <div className="container">
        <header className="header">
          <h1>🗳️ Voting DApp</h1>
          <div className="account-info">
            <p><strong>Connected:</strong> {account.substring(0, 6)}...{account.substring(38)}</p>
            {isOwner && <span className="badge">Owner</span>}
            <button onClick={handleRefresh} className="btn btn-small" disabled={loading}>
              🔄 Refresh
            </button>
          </div>
        </header>

        {/* Network Warning Banner */}
        {networkWarning && (
          <div className="error-box" style={{ backgroundColor: '#ff6b6b', color: 'white', padding: '20px', marginBottom: '20px' }}>
            <h3>⚠️ Wrong Network Detected!</h3>
            <p><strong>Current Chain ID: {currentChainId}</strong></p>
            <p>You need to be on Chain ID 1337 or 31337 (Hardhat Local)</p>
            <p style={{ marginTop: '10px', fontSize: '14px' }}>
              See browser console for instructions on how to fix this.
            </p>
          </div>
        )}

        {error && <div className="error-box">{error}</div>}

        {/* Add Candidate Section (Owner Only) */}
        {isOwner && (
          <div className="section">
            <h2>➕ Add Candidate (Owner Only)</h2>
            <form onSubmit={handleAddCandidate} className="add-candidate-form">
              <input
                type="text"
                placeholder="Enter candidate name"
                value={newCandidateName}
                onChange={(e) => setNewCandidateName(e.target.value)}
                disabled={loading}
              />
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Adding...' : 'Add Candidate'}
              </button>
            </form>
          </div>
        )}

        {/* Candidates List */}
        <div className="section">
          <h2>📋 Candidates</h2>
          {loading && candidates.length === 0 ? (
            <p>Loading candidates...</p>
          ) : candidates.length === 0 ? (
            <p className="no-data">No candidates yet. {isOwner && 'Add some candidates to get started!'}</p>
          ) : (
            <div className="candidates-grid">
              {candidates.map((candidate) => (
                <div key={candidate.index} className="candidate-card">
                  <h3>{candidate.name}</h3>
                  <p className="vote-count">
                    <strong>{candidate.voteCount}</strong> vote{candidate.voteCount !== '1' ? 's' : ''}
                  </p>
                  {!hasVoted ? (
                    <button
                      onClick={() => handleVote(candidate.index)}
                      className="btn btn-vote"
                      disabled={loading}
                    >
                      {loading ? 'Voting...' : '🗳️ Vote'}
                    </button>
                  ) : (
                    <span className="voted-badge">Already Voted</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Winner Section */}
        {winner && candidates.length > 0 && (
          <div className="section winner-section">
            <h2>🏆 Current Winner</h2>
            <p className="winner-name">{winner}</p>
          </div>
        )}

        {/* User Status */}
        <div className="section status-section">
          <h3>Your Voting Status</h3>
          <p>
            {hasVoted ? (
              <span className="status-voted">✅ You have already voted</span>
            ) : (
              <span className="status-not-voted">⏳ You haven't voted yet</span>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}

export default App;
