import React from 'react';
import styled from 'styled-components';

const CircleContainer = styled.div`
  position: relative;
  display: inline-block;
`;

const Circle = styled.svg`
  transform: rotate(-90deg);
`;

const CircleBackground = styled.circle`
  fill: none;
  stroke: rgba(255, 255, 255, 0.2);
  stroke-width: ${props => props.strokeWidth || 8};
`;

const CircleProgress = styled.circle`
  fill: none;
  stroke: ${props => props.color || '#4ade80'};
  stroke-width: ${props => props.strokeWidth || 8};
  stroke-linecap: round;
  stroke-dasharray: ${props => 2 * Math.PI * props.radius};
  stroke-dashoffset: ${props => 2 * Math.PI * props.radius * (1 - props.progress / 100)};
  transition: stroke-dashoffset 0.5s ease-in-out;
`;

const CenterText = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: white;
  font-size: 1.2rem;
  font-weight: 600;
  text-align: center;
`;

const Percentage = styled.div`
  font-size: 1.5rem;
  font-weight: 700;
  color: ${props => props.color || '#4ade80'};
`;

const Label = styled.div`
  font-size: 0.8rem;
  opacity: 0.8;
  margin-top: 0.25rem;
`;

function ProgressRing({ 
  progress = 0, 
  size = 120, 
  strokeWidth = 8, 
  color = '#4ade80',
  showPercentage = true,
  label = 'Progress'
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <CircleContainer>
      <Circle width={size} height={size}>
        <CircleBackground
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
        />
        <CircleProgress
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          color={color}
          radius={radius}
          progress={Math.min(Math.max(progress, 0), 100)}
        />
      </Circle>
      {showPercentage && (
        <CenterText>
          <Percentage color={color}>
            {Math.round(progress)}%
          </Percentage>
          <Label>{label}</Label>
        </CenterText>
      )}
    </CircleContainer>
  );
}

export default ProgressRing;
