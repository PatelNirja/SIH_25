import React from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { useQuery } from 'react-query';
import { FaMedal, FaTrophy, FaStar, FaAward } from 'react-icons/fa';

import { badgesAPI } from '../services/api';
import LoadingSpinner from './LoadingSpinner';

const BadgeContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 1rem;
  margin-top: 1rem;
`;

const BadgeItem = styled(motion.div)`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 1rem;
  padding: 1rem;
  text-align: center;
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

  ${props => props.earned && `
    background: linear-gradient(135deg, rgba(251, 191, 36, 0.2), rgba(245, 158, 11, 0.2));
    border-color: rgba(251, 191, 36, 0.3);
  `}
`;

const BadgeIcon = styled.div`
  font-size: 2rem;
  margin-bottom: 0.5rem;
  color: ${props => props.earned ? '#fbbf24' : 'rgba(255, 255, 255, 0.5)'};
`;

const BadgeName = styled.div`
  font-size: 0.8rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
  opacity: ${props => props.earned ? 1 : 0.6};
`;

const BadgeDescription = styled.div`
  font-size: 0.7rem;
  opacity: 0.7;
  line-height: 1.2;
`;

const EarnedOverlay = styled.div`
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  color: #fbbf24;
  font-size: 0.8rem;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 2rem;
  color: rgba(255, 255, 255, 0.6);
`;

const EmptyIcon = styled.div`
  font-size: 3rem;
  margin-bottom: 1rem;
  opacity: 0.5;
`;

const EmptyText = styled.div`
  font-size: 1rem;
  margin-bottom: 0.5rem;
`;

const EmptySubtext = styled.div`
  font-size: 0.9rem;
  opacity: 0.7;
`;

const getBadgeIcon = (category) => {
  switch (category?.toLowerCase()) {
    case 'achievement':
      return <FaTrophy />;
    case 'milestone':
      return <FaMedal />;
    case 'special':
      return <FaStar />;
    default:
      return <FaAward />;
  }
};

function BadgeShowcase({ userId, limit = 6 }) {
  const { data: userBadges, isLoading } = useQuery(
    ['userBadges', userId],
    () => badgesAPI.getUserBadges(userId),
    {
      enabled: !!userId,
    }
  );

  const { data: allBadges } = useQuery(
    'allBadges',
    () => badgesAPI.getBadges({ limit: 20 }),
    {
      enabled: !!userId,
    }
  );

  if (isLoading) {
    return <LoadingSpinner text="Loading badges..." />;
  }

  const earnedBadgeIds = new Set(
    userBadges?.data?.map(badge => badge.badge_id) || []
  );

  const badgesToShow = (allBadges?.data || [])
    .slice(0, limit)
    .map(badge => ({
      ...badge,
      earned: earnedBadgeIds.has(badge.id)
    }));

  if (badgesToShow.length === 0) {
    return (
      <EmptyState>
        <EmptyIcon>🏆</EmptyIcon>
        <EmptyText>No badges available yet</EmptyText>
        <EmptySubtext>Complete challenges to earn your first badge!</EmptySubtext>
      </EmptyState>
    );
  }

  return (
    <BadgeContainer>
      {badgesToShow.map((badge, index) => (
        <BadgeItem
          key={badge.id}
          earned={badge.earned}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: index * 0.1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {badge.earned && (
            <EarnedOverlay>
              ✓
            </EarnedOverlay>
          )}
          <BadgeIcon earned={badge.earned}>
            {getBadgeIcon(badge.category)}
          </BadgeIcon>
          <BadgeName earned={badge.earned}>
            {badge.name}
          </BadgeName>
          <BadgeDescription>
            {badge.description}
          </BadgeDescription>
        </BadgeItem>
      ))}
    </BadgeContainer>
  );
}

export default BadgeShowcase;
