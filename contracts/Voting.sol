// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title Voting
 * @dev Simple voting contract with candidate management
 */
contract Voting {
    struct Candidate {
        string name;
        uint256 voteCount;
    }

    address public owner;
    Candidate[] public candidates;
    mapping(address => bool) public hasVoted;

    event CandidateAdded(uint256 indexed candidateIndex, string name);
    event VoteCast(address indexed voter, uint256 indexed candidateIndex);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }

    modifier hasNotVoted() {
        require(!hasVoted[msg.sender], "You have already voted");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    /**
     * @dev Add a new candidate (only owner)
     * @param name Name of the candidate
     */
    function addCandidate(string memory name) public onlyOwner {
        require(bytes(name).length > 0, "Candidate name cannot be empty");
        candidates.push(Candidate({
            name: name,
            voteCount: 0
        }));
        emit CandidateAdded(candidates.length - 1, name);
    }

    /**
     * @dev Cast a vote for a candidate (one vote per address)
     * @param candidateIndex Index of the candidate to vote for
     */
    function vote(uint256 candidateIndex) public hasNotVoted {
        require(candidateIndex < candidates.length, "Invalid candidate index");
        
        candidates[candidateIndex].voteCount++;
        hasVoted[msg.sender] = true;
        
        emit VoteCast(msg.sender, candidateIndex);
    }

    /**
     * @dev Get all candidates with their vote counts
     * @return Array of candidate names and vote counts
     */
    function getCandidates() public view returns (Candidate[] memory) {
        return candidates;
    }

    /**
     * @dev Get the winner (candidate with most votes)
     * @dev Note: In case of a tie, the first candidate with the highest votes is returned
     * @return Winner's name
     */
    function getWinner() public view returns (string memory) {
        require(candidates.length > 0, "No candidates available");
        
        uint256 winningVoteCount = 0;
        uint256 winningIndex = 0;
        
        for (uint256 i = 0; i < candidates.length; i++) {
            if (candidates[i].voteCount > winningVoteCount) {
                winningVoteCount = candidates[i].voteCount;
                winningIndex = i;
            }
        }
        
        return candidates[winningIndex].name;
    }

    /**
     * @dev Get total number of candidates
     * @return Number of candidates
     */
    function getCandidateCount() public view returns (uint256) {
        return candidates.length;
    }

    /**
     * @dev Check if an address has voted
     * @param voter Address to check
     * @return Boolean indicating if the address has voted
     */
    function hasAddressVoted(address voter) public view returns (bool) {
        return hasVoted[voter];
    }
}
