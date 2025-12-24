import React from 'react';
import './SkeletonLoader.css';

interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  borderRadius?: string | number;
  className?: string;
  animate?: boolean;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = '1rem',
  borderRadius = '4px',
  className = '',
  animate = true
}) => {
  const style = {
    width: typeof width === 'number' ? `${width}px` : width,
    height: typeof height === 'number' ? `${height}px` : height,
    borderRadius: typeof borderRadius === 'number' ? `${borderRadius}px` : borderRadius
  };

  return (
    <div
      className={`skeleton ${animate ? 'skeleton--animate' : ''} ${className}`}
      style={style}
      aria-hidden="true"
    />
  );
};

// Predefined skeleton components for common use cases
export const SkeletonText: React.FC<{
  lines?: number;
  className?: string;
}> = ({ lines = 1, className = '' }) => {
  return (
    <div className={`skeleton-text ${className}`}>
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton
          key={index}
          height="1rem"
          width={index === lines - 1 ? '75%' : '100%'}
          className="skeleton-text__line"
        />
      ))}
    </div>
  );
};

export const SkeletonCard: React.FC<{
  hasImage?: boolean;
  hasTitle?: boolean;
  hasDescription?: boolean;
  descriptionLines?: number;
  className?: string;
}> = ({
  hasImage = true,
  hasTitle = true,
  hasDescription = true,
  descriptionLines = 3,
  className = ''
}) => {
  return (
    <div className={`skeleton-card ${className}`}>
      {hasImage && (
        <Skeleton
          height="200px"
          borderRadius="8px 8px 0 0"
          className="skeleton-card__image"
        />
      )}
      <div className="skeleton-card__content">
        {hasTitle && (
          <Skeleton
            height="1.5rem"
            width="80%"
            className="skeleton-card__title"
          />
        )}
        {hasDescription && (
          <SkeletonText
            lines={descriptionLines}
            className="skeleton-card__description"
          />
        )}
      </div>
    </div>
  );
};

export const SkeletonList: React.FC<{
  items?: number;
  itemHeight?: string | number;
  className?: string;
}> = ({ items = 5, itemHeight = '3rem', className = '' }) => {
  return (
    <div className={`skeleton-list ${className}`}>
      {Array.from({ length: items }, (_, index) => (
        <Skeleton
          key={index}
          height={itemHeight}
          className="skeleton-list__item"
        />
      ))}
    </div>
  );
};

export const SkeletonTable: React.FC<{
  rows?: number;
  columns?: number;
  hasHeader?: boolean;
  className?: string;
}> = ({ rows = 5, columns = 4, hasHeader = true, className = '' }) => {
  return (
    <div className={`skeleton-table ${className}`}>
      {hasHeader && (
        <div className="skeleton-table__header">
          {Array.from({ length: columns }, (_, index) => (
            <Skeleton
              key={index}
              height="2rem"
              className="skeleton-table__header-cell"
            />
          ))}
        </div>
      )}
      <div className="skeleton-table__body">
        {Array.from({ length: rows }, (_, rowIndex) => (
          <div key={rowIndex} className="skeleton-table__row">
            {Array.from({ length: columns }, (_, colIndex) => (
              <Skeleton
                key={colIndex}
                height="2.5rem"
                className="skeleton-table__cell"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

// Specialized skeletons for the Maharashtra app
export const SkeletonCityCard: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`skeleton-city-card ${className}`}>
      <Skeleton height="150px" borderRadius="8px 8px 0 0" />
      <div className="skeleton-city-card__content">
        <Skeleton height="1.5rem" width="70%" className="skeleton-city-card__title" />
        <Skeleton height="1rem" width="50%" className="skeleton-city-card__tier" />
        <SkeletonText lines={2} className="skeleton-city-card__description" />
        <div className="skeleton-city-card__stats">
          <Skeleton height="1rem" width="40%" />
          <Skeleton height="1rem" width="35%" />
        </div>
      </div>
    </div>
  );
};

export const SkeletonFoodCard: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`skeleton-food-card ${className}`}>
      <Skeleton height="120px" borderRadius="8px 8px 0 0" />
      <div className="skeleton-food-card__content">
        <Skeleton height="1.25rem" width="80%" className="skeleton-food-card__name" />
        <Skeleton height="0.875rem" width="60%" className="skeleton-food-card__local-name" />
        <SkeletonText lines={2} className="skeleton-food-card__description" />
        <div className="skeleton-food-card__footer">
          <Skeleton height="1rem" width="30%" />
          <Skeleton height="1rem" width="25%" />
        </div>
      </div>
    </div>
  );
};

export const SkeletonTranslationResult: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`skeleton-translation-result ${className}`}>
      <div className="skeleton-translation-result__original">
        <Skeleton height="1rem" width="30%" className="skeleton-translation-result__label" />
        <Skeleton height="1.5rem" width="90%" className="skeleton-translation-result__text" />
      </div>
      <div className="skeleton-translation-result__translated">
        <Skeleton height="1rem" width="35%" className="skeleton-translation-result__label" />
        <Skeleton height="1.5rem" width="85%" className="skeleton-translation-result__text" />
        <Skeleton height="1rem" width="70%" className="skeleton-translation-result__pronunciation" />
      </div>
    </div>
  );
};

export const SkeletonRouteResult: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`skeleton-route-result ${className}`}>
      <div className="skeleton-route-result__header">
        <Skeleton height="1.25rem" width="60%" />
        <Skeleton height="1rem" width="40%" />
      </div>
      <div className="skeleton-route-result__details">
        <Skeleton height="1rem" width="50%" />
        <Skeleton height="1rem" width="45%" />
        <Skeleton height="1rem" width="55%" />
      </div>
      <Skeleton height="200px" borderRadius="8px" className="skeleton-route-result__map" />
    </div>
  );
};