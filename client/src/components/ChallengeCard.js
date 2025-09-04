import React from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { 
  FaLeaf, 
  FaClock, 
  FaFire, 
  FaCheckCircle,
  FaExclamationCircle,
  FaTree,
  FaRecycle,
  FaWater,
  FaBolt
} from 'react-icons/fa';

const Card = styled(motion.div)`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 1rem;
  padding: 1.5rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: white;
  position: relative;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
  }

  ${props => props.compact && `
    padding: 1rem;
  `}
`;

const CardHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
`;

const CategoryIcon = styled.div`
  font-size: 1.5rem;
  color: ${props => props.color || '#4ade80'};
  margin-bottom: 0.5rem;
`;

const Title = styled.h3`
  font-size: ${props => props.compact ? '1.1rem' : '1.3rem'};
  font-weight: 600;
  margin-bottom: 0.5rem;
  line-height: 1.3;
`;

const Description = styled.p`
  font-size: 0.9rem;
  opacity: 0.8;
  line-height: 1.4;
  margin-bottom: 1rem;
  display: -webkit-box;
  -webkit-line-clamp: ${props => props.compact ? 2 : 3};
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const CardFooter = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 1rem;
`;

const PointsBadge = styled.div`
  background: linear-gradient(45deg, #fbbf24, #f59e0b);
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.8rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.25rem;
`;

const DifficultyBadge = styled.div`
  background: ${props => {
    switch (props.difficulty) {
      case 'easy': return 'linear-gradient(45deg, #4ade80, #22c55e)';
      case 'medium': return 'linear-gradient(45deg, #fbbf24, #f59e0b)';
      case 'hard': return 'linear-gradient(45deg, #ef4444, #dc2626)';
      default: return 'linear-gradient(45deg, #6b7280, #4b5563)';
    }
  }};
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: capitalize;
`;

const StatusBadge = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.8rem;
  font-weight: 500;
  color: ${props => {
    switch (props.status) {
      case 'completed': return '#4ade80';
      case 'verified': return '#22c55e';
      case 'rejected': return '#ef4444';
      case 'pending': return '#fbbf24';
      default: return '#6b7280';
    }
  }};
`;

const Duration = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.8rem;
  opacity: 0.7;
`;

const Co2Saved = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.8rem;
  color: #4ade80;
  font-weight: 500;
`;

const getCategoryIcon = (category) => {
  switch (category?.toLowerCase()) {
    case 'energy':
      return <FaBolt />;
    case 'water':
      return <FaWater />;
    case 'waste':
      return <FaRecycle />;
    case 'nature':
    case 'biodiversity':
      return <FaTree />;
    default:
      return <FaLeaf />;
  }
};

const getCategoryColor = (category) => {
  switch (category?.toLowerCase()) {
    case 'energy':
      return '#fbbf24';
    case 'water':
      return '#3b82f6';
    case 'waste':
      return '#8b5cf6';
    case 'nature':
    case 'biodiversity':
      return '#22c55e';
    default:
      return '#4ade80';
  }
};

function ChallengeCard({ 
  challenge, 
  compact = false, 
  onClick,
  showStatus = false,
  userChallenge 
}) {
  const {
    id,
    title,
    description,
    category,
    difficulty,
    points_reward,
    co2_saved,
    duration_days,
    requires_verification,
    status
  } = challenge;

  const handleClick = () => {
    if (onClick) {
      onClick(challenge);
    }
  };

  return (
    <Card
      compact={compact}
      onClick={handleClick}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <CardHeader>
        <div>
          <CategoryIcon color={getCategoryColor(category)}>
            {getCategoryIcon(category)}
          </CategoryIcon>
          <Title compact={compact}>{title}</Title>
        </div>
        {showStatus && userChallenge && (
          <StatusBadge status={userChallenge.status}>
            {userChallenge.status === 'verified' && <FaCheckCircle />}
            {userChallenge.status === 'rejected' && <FaExclamationCircle />}
            {userChallenge.status === 'pending' && <FaClock />}
            {userChallenge.status === 'completed' && <FaFire />}
            {userChallenge.status}
          </StatusBadge>
        )}
      </CardHeader>

      <Description compact={compact}>
        {description}
      </Description>

      <CardFooter>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <PointsBadge>
            <FaLeaf />
            {points_reward} pts
          </PointsBadge>
          <DifficultyBadge difficulty={difficulty}>
            {difficulty}
          </DifficultyBadge>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          {co2_saved && (
            <Co2Saved>
              <FaTree />
              {co2_saved}kg CO₂
            </Co2Saved>
          )}
          {duration_days && (
            <Duration>
              <FaClock />
              {duration_days} day{duration_days > 1 ? 's' : ''}
            </Duration>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}

export default ChallengeCard;
