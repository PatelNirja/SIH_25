import React, { useState } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { useQuery } from 'react-query';
import { 
  FaLeaf, 
  FaFilter, 
  FaSearch,
  FaFire,
  FaClock,
  FaTree,
  FaRecycle,
  FaWater,
  FaBolt,
  FaPlay,
  FaCheckCircle,
  FaExclamationCircle
} from 'react-icons/fa';

import { challengesAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ChallengeCard from '../components/ChallengeCard';

const ChallengesContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 2rem 1rem;
`;

const Header = styled(motion.div)`
  text-align: center;
  margin-bottom: 3rem;
  color: white;
`;

const Title = styled.h1`
  font-size: 3rem;
  font-weight: 700;
  margin-bottom: 1rem;
  background: linear-gradient(45deg, #4ade80, #22c55e);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;

  @media (max-width: 768px) {
    font-size: 2rem;
  }
`;

const Subtitle = styled.p`
  font-size: 1.2rem;
  opacity: 0.9;
  max-width: 600px;
  margin: 0 auto;
`;

const Filters = styled.div`
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  justify-content: center;
`;

const FilterButton = styled.button`
  background: ${props => props.active ? 'linear-gradient(45deg, #4ade80, #22c55e)' : 'rgba(255, 255, 255, 0.1)'};
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 0.75rem 1.5rem;
  border-radius: 50px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  &:hover {
    background: linear-gradient(45deg, #4ade80, #22c55e);
    transform: translateY(-2px);
  }
`;

const SearchBar = styled.div`
  position: relative;
  margin-bottom: 2rem;
  max-width: 400px;
  margin-left: auto;
  margin-right: auto;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 1rem 1.5rem 1rem 3rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 50px;
  background: rgba(255, 255, 255, 0.1);
  color: white;
  font-size: 1rem;
  transition: all 0.3s ease;

  &::placeholder {
    color: rgba(255, 255, 255, 0.6);
  }

  &:focus {
    outline: none;
    border-color: #4ade80;
    box-shadow: 0 0 0 3px rgba(74, 222, 128, 0.1);
  }
`;

const SearchIcon = styled.div`
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: rgba(255, 255, 255, 0.6);
  font-size: 1.2rem;
`;

const ChallengesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 2rem;
  max-width: 1200px;
  margin: 0 auto;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 4rem 2rem;
  color: white;
`;

const EmptyIcon = styled.div`
  font-size: 4rem;
  margin-bottom: 1rem;
  opacity: 0.6;
`;

const EmptyTitle = styled.h3`
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
`;

const EmptyText = styled.p`
  opacity: 0.8;
  font-size: 1.1rem;
`;

const StatsSection = styled(motion.div)`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 1.5rem;
  padding: 2rem;
  margin-bottom: 3rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: white;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 2rem;
  text-align: center;
`;

const StatItem = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
`;

const StatIcon = styled.div`
  font-size: 2.5rem;
  color: #4ade80;
  margin-bottom: 0.5rem;
`;

const StatNumber = styled.div`
  font-size: 2rem;
  font-weight: 700;
  color: white;
`;

const StatLabel = styled.div`
  font-size: 0.9rem;
  opacity: 0.8;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

function Challenges() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: challengesData, isLoading } = useQuery(
    ['challenges', selectedCategory, selectedDifficulty, searchQuery],
    () => challengesAPI.getChallenges({
      category: selectedCategory !== 'all' ? selectedCategory : undefined,
      difficulty: selectedDifficulty !== 'all' ? selectedDifficulty : undefined,
      search: searchQuery || undefined
    })
  );

  const { data: myChallengesData } = useQuery(
    'myChallenges',
    () => challengesAPI.getMyChallenges()
  );

  const categories = [
    { id: 'all', name: 'All Categories', icon: <FaLeaf /> },
    { id: 'energy', name: 'Energy', icon: <FaBolt /> },
    { id: 'water', name: 'Water', icon: <FaWater /> },
    { id: 'waste', name: 'Waste', icon: <FaRecycle /> },
    { id: 'nature', name: 'Nature', icon: <FaTree /> }
  ];

  const difficulties = [
    { id: 'all', name: 'All Levels' },
    { id: 'easy', name: 'Easy' },
    { id: 'medium', name: 'Medium' },
    { id: 'hard', name: 'Hard' }
  ];

  const challenges = challengesData?.data?.challenges || [];
  const myChallenges = myChallengesData?.data?.challenges || [];

  // Calculate stats
  const totalChallenges = challenges.length;
  const completedChallenges = myChallenges.filter(c => c.status === 'verified').length;
  const pendingChallenges = myChallenges.filter(c => c.status === 'pending').length;
  const totalPoints = myChallenges.reduce((sum, c) => sum + (c.points_earned || 0), 0);

  if (isLoading) {
    return <LoadingSpinner text="Loading challenges..." />;
  }

  return (
    <ChallengesContainer>
      <Header
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Title>Eco Challenges</Title>
        <Subtitle>
          Complete real-world environmental actions and earn points for making a difference
        </Subtitle>
      </Header>

      <StatsSection
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <StatsGrid>
          <StatItem>
            <StatIcon><FaLeaf /></StatIcon>
            <StatNumber>{totalChallenges}</StatNumber>
            <StatLabel>Available Challenges</StatLabel>
          </StatItem>
          <StatItem>
            <StatIcon><FaCheckCircle /></StatIcon>
            <StatNumber>{completedChallenges}</StatNumber>
            <StatLabel>Completed</StatLabel>
          </StatItem>
          <StatItem>
            <StatIcon><FaClock /></StatIcon>
            <StatNumber>{pendingChallenges}</StatNumber>
            <StatLabel>In Progress</StatLabel>
          </StatItem>
          <StatItem>
            <StatIcon><FaFire /></StatIcon>
            <StatNumber>{totalPoints}</StatNumber>
            <StatLabel>Points Earned</StatLabel>
          </StatItem>
        </StatsGrid>
      </StatsSection>

      <SearchBar>
        <SearchIcon>
          <FaSearch />
        </SearchIcon>
        <SearchInput
          type="text"
          placeholder="Search challenges..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </SearchBar>

      <Filters>
        {categories.map((category) => (
          <FilterButton
            key={category.id}
            active={selectedCategory === category.id}
            onClick={() => setSelectedCategory(category.id)}
          >
            {category.icon}
            {category.name}
          </FilterButton>
        ))}
      </Filters>

      <Filters>
        {difficulties.map((difficulty) => (
          <FilterButton
            key={difficulty.id}
            active={selectedDifficulty === difficulty.id}
            onClick={() => setSelectedDifficulty(difficulty.id)}
          >
            {difficulty.name}
          </FilterButton>
        ))}
      </Filters>

      {challenges.length === 0 ? (
        <EmptyState>
          <EmptyIcon>🌱</EmptyIcon>
          <EmptyTitle>No challenges found</EmptyTitle>
          <EmptyText>
            {searchQuery 
              ? 'Try adjusting your search terms'
              : 'Check back soon for new eco-challenges!'
            }
          </EmptyText>
        </EmptyState>
      ) : (
        <ChallengesGrid>
          {challenges.map((challenge, index) => {
            const userChallenge = myChallenges.find(uc => uc.challenge_id === challenge.id);
            return (
              <ChallengeCard
                key={challenge.id}
                challenge={challenge}
                userChallenge={userChallenge}
                showStatus={true}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              />
            );
          })}
        </ChallengesGrid>
      )}
    </ChallengesContainer>
  );
}

export default Challenges;
