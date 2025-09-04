import React, { useState } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { useQuery } from 'react-query';
import { 
  FaBook, 
  FaClock, 
  FaStar, 
  FaPlay, 
  FaCheckCircle,
  FaFilter,
  FaSearch
} from 'react-icons/fa';

import { modulesAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const LearningContainer = styled.div`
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

const ModulesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 2rem;
  max-width: 1200px;
  margin: 0 auto;
`;

const ModuleCard = styled(motion.div)`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 1.5rem;
  padding: 2rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: white;
  position: relative;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
  }

  ${props => props.completed && `
    background: linear-gradient(135deg, rgba(74, 222, 128, 0.2), rgba(34, 197, 94, 0.2));
    border-color: rgba(74, 222, 128, 0.3);
  `}
`;

const ModuleHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
`;

const ModuleCategory = styled.div`
  background: linear-gradient(45deg, #3b82f6, #1d4ed8);
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
`;

const ModuleStatus = styled.div`
  color: #4ade80;
  font-size: 1.5rem;
`;

const ModuleTitle = styled.h3`
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 1rem;
  line-height: 1.3;
`;

const ModuleDescription = styled.p`
  opacity: 0.8;
  line-height: 1.5;
  margin-bottom: 1.5rem;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const ModuleFooter = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 1.5rem;
`;

const ModuleMeta = styled.div`
  display: flex;
  gap: 1rem;
  align-items: center;
`;

const MetaItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.9rem;
  opacity: 0.8;
`;

const StartButton = styled.button`
  background: linear-gradient(45deg, #4ade80, #22c55e);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 50px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(34, 197, 94, 0.3);
  }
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

function LearningModules() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: modulesData, isLoading } = useQuery(
    ['modules', selectedCategory, searchQuery],
    () => modulesAPI.getModules({
      category: selectedCategory !== 'all' ? selectedCategory : undefined,
      search: searchQuery || undefined
    })
  );

  const categories = [
    { id: 'all', name: 'All Modules', icon: <FaBook /> },
    { id: 'climate', name: 'Climate Change', icon: <FaStar /> },
    { id: 'biodiversity', name: 'Biodiversity', icon: <FaStar /> },
    { id: 'energy', name: 'Energy', icon: <FaStar /> },
    { id: 'waste', name: 'Waste Management', icon: <FaStar /> },
    { id: 'water', name: 'Water Conservation', icon: <FaStar /> }
  ];

  const modules = modulesData?.data || [];

  if (isLoading) {
    return <LoadingSpinner text="Loading learning modules..." />;
  }

  return (
    <LearningContainer>
      <Header
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Title>Learning Modules</Title>
        <Subtitle>
          Master environmental concepts through interactive lessons, quizzes, and real-world applications
        </Subtitle>
      </Header>

      <SearchBar>
        <SearchIcon>
          <FaSearch />
        </SearchIcon>
        <SearchInput
          type="text"
          placeholder="Search modules..."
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

      {modules.length === 0 ? (
        <EmptyState>
          <EmptyIcon>📚</EmptyIcon>
          <EmptyTitle>No modules found</EmptyTitle>
          <EmptyText>
            {searchQuery 
              ? 'Try adjusting your search terms'
              : 'Check back soon for new learning content!'
            }
          </EmptyText>
        </EmptyState>
      ) : (
        <ModulesGrid>
          {modules.map((module, index) => (
            <ModuleCard
              key={module.id}
              completed={module.completed}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              whileHover={{ scale: 1.02 }}
            >
              <ModuleHeader>
                <ModuleCategory>{module.category}</ModuleCategory>
                {module.completed && (
                  <ModuleStatus>
                    <FaCheckCircle />
                  </ModuleStatus>
                )}
              </ModuleHeader>

              <ModuleTitle>{module.title}</ModuleTitle>
              <ModuleDescription>{module.description}</ModuleDescription>

              <ModuleFooter>
                <ModuleMeta>
                  <MetaItem>
                    <FaClock />
                    {module.estimated_duration} min
                  </MetaItem>
                  <MetaItem>
                    <FaStar />
                    {module.points_reward} pts
                  </MetaItem>
                </ModuleMeta>

                <StartButton>
                  {module.completed ? 'Review' : 'Start'}
                  <FaPlay />
                </StartButton>
              </ModuleFooter>
            </ModuleCard>
          ))}
        </ModulesGrid>
      )}
    </LearningContainer>
  );
}

export default LearningModules;
