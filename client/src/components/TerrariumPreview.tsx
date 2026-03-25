import React, { useEffect, useRef } from 'react';
import { CustomTerrariumConfig, CustomizerCategory, CustomizerOption } from '@/api/customizer';

interface TerrariumPreviewProps {
  config: CustomTerrariumConfig;
  categories: CustomizerCategory[];
  className?: string;
}

export const TerrariumPreview: React.FC<TerrariumPreviewProps> = ({
  config,
  categories,
  className = ""
}) => {
  console.log('TerrariumPreview: Rendering with config:', config);
  
  const containerRef = useRef<HTMLDivElement>(null);

  // Helper function to get option by ID from categories
  const getOptionById = (categoryType: string, optionId: string): CustomizerOption | undefined => {
    if (!optionId) return undefined;
    const category = categories.find(c => c.type === categoryType);
    return category?.options.find(o => o._id === optionId);
  };

  // Get all selected components with their details
  const selectedComponents = {
    glass: getOptionById('glass', config.glass),
    ground: getOptionById('ground', config.ground),
    grass: getOptionById('grass', config.grass),
    rocks: getOptionById('rocks', config.rocks),
    largePlant: getOptionById('largePlants', config.largePlant),
    smallPlant1: getOptionById('smallPlants', config.smallPlant1),
    smallPlant2: getOptionById('smallPlants', config.smallPlant2),
    smallPlant3: getOptionById('smallPlants', config.smallPlant3),
  };

  console.log('TerrariumPreview: Selected components:', selectedComponents);

  // Log which components have valid data
  console.log('TerrariumPreview: Component availability check:', {
    hasGlass: !!selectedComponents.glass,
    hasGround: !!selectedComponents.ground,
    hasGrass: !!selectedComponents.grass,
    hasRocks: !!selectedComponents.rocks,
    hasLargePlant: !!selectedComponents.largePlant,
    hasSmallPlant1: !!selectedComponents.smallPlant1,
    hasSmallPlant2: !!selectedComponents.smallPlant2,
    hasSmallPlant3: !!selectedComponents.smallPlant3,
  });

  // Log image URLs for debugging
  Object.entries(selectedComponents).forEach(([key, component]) => {
    if (component) {
      console.log(`TerrariumPreview: ${key} image URL:`, component.image);
    }
  });

  useEffect(() => {
    // Log container dimensions and visibility
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      console.log('TerrariumPreview: Container dimensions:', {
        width: rect.width,
        height: rect.height,
        visible: rect.width > 0 && rect.height > 0,
        top: rect.top,
        left: rect.left
      });
    }
  }, []);

  // Add image load error logging
  const handleImageError = (componentName: string, imageUrl: string) => {
    console.error(`TerrariumPreview: Failed to load ${componentName} image:`, imageUrl);
  };

  const handleImageLoad = (componentName: string, imageUrl: string) => {
    console.log(`TerrariumPreview: Successfully loaded ${componentName} image:`, imageUrl);
  };

  return (
    <div 
      ref={containerRef}
      className={`relative w-full h-96 bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900 dark:to-emerald-900 rounded-2xl overflow-hidden ${className}`}
    >
      {/* Log rendering state */}
      {console.log('TerrariumPreview: About to render visual elements')}
      
      {/* 3D Scene Container */}
      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{
          perspective: '1000px',
          perspectiveOrigin: 'center center'
        }}
      >
        {console.log('TerrariumPreview: Rendering 3D scene container')}
        
        {/* Main 3D Terrarium Container */}
        <div
          className="relative w-72 h-72"
          style={{
            transformStyle: 'preserve-3d',
            transform: 'rotateX(-10deg) rotateY(15deg)',
          }}
        >
          {console.log('TerrariumPreview: Rendering main 3D container')}

          {/* Glass Container - Outer Shell */}
          <div
            className="absolute inset-0 rounded-full border-4 border-gray-300/60 bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm"
            style={{
              transform: 'translateZ(0px)',
              boxShadow: 'inset 0 0 50px rgba(255,255,255,0.1), 0 20px 40px rgba(0,0,0,0.1)',
            }}
          >
            {console.log('TerrariumPreview: Rendering glass container')}
            {/* Glass reflection effect */}
            <div
              className="absolute top-6 left-6 w-16 h-16 bg-white/20 rounded-full blur-sm"
              style={{ transform: 'translateZ(1px)' }}
            ></div>
          </div>

          {/* Ground Layer - Bottom of terrarium */}
          {selectedComponents.ground && (
            <div
              className="absolute bottom-0 left-0 right-0 h-16 rounded-b-full overflow-hidden"
              style={{
                transform: 'translateZ(-20px) rotateX(-90deg) translateY(20px)',
                transformOrigin: 'center bottom',
              }}
            >
              {console.log('TerrariumPreview: Rendering ground layer with image:', selectedComponents.ground.image)}
              <div
                className="w-full h-full bg-cover bg-center opacity-80"
                style={{
                  backgroundImage: `url(${selectedComponents.ground.image})`,
                  filter: 'brightness(0.8) contrast(1.1)',
                }}
              ></div>
            </div>
          )}

          {/* Grass Layer - Above ground */}
          {selectedComponents.grass && (
            <div
              className="absolute bottom-0 left-0 right-0 h-20 rounded-b-full overflow-hidden"
              style={{
                transform: 'translateZ(-15px) rotateX(-85deg) translateY(15px)',
                transformOrigin: 'center bottom',
              }}
            >
              {console.log('TerrariumPreview: Rendering grass layer with image:', selectedComponents.grass.image)}
              <div
                className="w-full h-full bg-cover bg-center opacity-90"
                style={{
                  backgroundImage: `url(${selectedComponents.grass.image})`,
                  filter: 'brightness(0.9) saturate(1.2)',
                }}
              ></div>
            </div>
          )}

          {/* Rocks - Scattered around bottom */}
          {selectedComponents.rocks && (
            <div
              className="absolute bottom-12 left-1/4 w-12 h-12"
              style={{
                transform: 'translateZ(10px) rotateX(-20deg)',
              }}
            >
              {console.log('TerrariumPreview: Rendering rocks with image:', selectedComponents.rocks.image)}
              <img
                src={selectedComponents.rocks.image}
                alt={selectedComponents.rocks.name}
                className="w-full h-full object-contain drop-shadow-lg"
                onError={() => handleImageError('rocks', selectedComponents.rocks?.image || '')}
                onLoad={() => handleImageLoad('rocks', selectedComponents.rocks?.image || '')}
              />
            </div>
          )}

          {/* Additional rock placement */}
          {selectedComponents.rocks && (
            <div
              className="absolute bottom-8 right-1/3 w-8 h-8"
              style={{
                transform: 'translateZ(5px) rotateY(45deg)',
              }}
            >
              <img
                src={selectedComponents.rocks.image}
                alt={selectedComponents.rocks.name}
                className="w-full h-full object-contain drop-shadow-md opacity-80"
                onError={() => handleImageError('rocks-2', selectedComponents.rocks?.image || '')}
                onLoad={() => handleImageLoad('rocks-2', selectedComponents.rocks?.image || '')}
              />
            </div>
          )}

          {/* Large Plant - Center focal point */}
          {selectedComponents.largePlant && (
            <div
              className="absolute bottom-16 left-1/2 w-20 h-24 -translate-x-1/2"
              style={{
                transform: 'translateZ(15px) rotateX(-5deg)',
              }}
            >
              {console.log('TerrariumPreview: Rendering large plant with image:', selectedComponents.largePlant.image)}
              <img
                src={selectedComponents.largePlant.image}
                alt={selectedComponents.largePlant.name}
                className="w-full h-full object-contain drop-shadow-xl"
                style={{
                  filter: 'brightness(1.1) saturate(1.3) drop-shadow(0 4px 8px rgba(0,0,0,0.2))',
                }}
                onError={() => handleImageError('largePlant', selectedComponents.largePlant?.image || '')}
                onLoad={() => handleImageLoad('largePlant', selectedComponents.largePlant?.image || '')}
              />
            </div>
          )}

          {/* Small Plant 1 - Right side */}
          {selectedComponents.smallPlant1 && (
            <div
              className="absolute bottom-12 right-1/4 w-10 h-12"
              style={{
                transform: 'translateZ(8px) rotateY(-15deg)',
              }}
            >
              {console.log('TerrariumPreview: Rendering small plant 1 with image:', selectedComponents.smallPlant1.image)}
              <img
                src={selectedComponents.smallPlant1.image}
                alt={selectedComponents.smallPlant1.name}
                className="w-full h-full object-contain drop-shadow-lg"
                style={{
                  filter: 'brightness(1.05) saturate(1.2)',
                }}
                onError={() => handleImageError('smallPlant1', selectedComponents.smallPlant1?.image || '')}
                onLoad={() => handleImageLoad('smallPlant1', selectedComponents.smallPlant1?.image || '')}
              />
            </div>
          )}

          {/* Small Plant 2 - Left side */}
          {selectedComponents.smallPlant2 && (
            <div
              className="absolute bottom-10 left-1/5 w-8 h-10"
              style={{
                transform: 'translateZ(6px) rotateY(20deg)',
              }}
            >
              {console.log('TerrariumPreview: Rendering small plant 2 with image:', selectedComponents.smallPlant2.image)}
              <img
                src={selectedComponents.smallPlant2.image}
                alt={selectedComponents.smallPlant2.name}
                className="w-full h-full object-contain drop-shadow-md"
                style={{
                  filter: 'brightness(0.95) saturate(1.1)',
                }}
                onError={() => handleImageError('smallPlant2', selectedComponents.smallPlant2?.image || '')}
                onLoad={() => handleImageLoad('smallPlant2', selectedComponents.smallPlant2?.image || '')}
              />
            </div>
          )}

          {/* Small Plant 3 - Back right */}
          {selectedComponents.smallPlant3 && (
            <div
              className="absolute bottom-14 right-1/3 w-7 h-9"
              style={{
                transform: 'translateZ(-5px) rotateY(-30deg) scale(0.8)',
              }}
            >
              {console.log('TerrariumPreview: Rendering small plant 3 with image:', selectedComponents.smallPlant3.image)}
              <img
                src={selectedComponents.smallPlant3.image}
                alt={selectedComponents.smallPlant3.name}
                className="w-full h-full object-contain drop-shadow-sm opacity-90"
                style={{
                  filter: 'brightness(0.9) saturate(1.0)',
                }}
                onError={() => handleImageError('smallPlant3', selectedComponents.smallPlant3?.image || '')}
                onLoad={() => handleImageLoad('smallPlant3', selectedComponents.smallPlant3?.image || '')}
              />
            </div>
          )}

          {/* Glass Container - Inner reflection */}
          <div
            className="absolute inset-0 rounded-full pointer-events-none"
            style={{
              transform: 'translateZ(30px)',
              background: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.15) 0%, transparent 50%)',
            }}
          ></div>

          {/* Ambient lighting effects */}
          <div
            className="absolute inset-0 rounded-full pointer-events-none"
            style={{
              transform: 'translateZ(25px)',
              background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, transparent 60%)',
            }}
          ></div>

          {/* Fallback content when no components are selected */}
          {!selectedComponents.glass && !selectedComponents.ground && !selectedComponents.grass && (
            <div
              className="absolute inset-0 flex items-center justify-center text-center"
              style={{ transform: 'translateZ(20px)' }}
            >
              {console.log('TerrariumPreview: Rendering fallback content - no components selected')}
              <div>
                <div className="text-6xl mb-4 animate-pulse">🌱</div>
                <p className="text-lg font-medium text-muted-foreground">
                  Select Components
                </p>
                <p className="text-sm text-muted-foreground">
                  Choose glass, ground, and grass to see your 3D terrarium
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Floating particles for ambiance */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div
            className="absolute top-1/4 left-1/4 w-2 h-2 bg-green-200 rounded-full opacity-30 animate-pulse"
            style={{
              animation: 'float 6s ease-in-out infinite',
              animationDelay: '0s'
            }}
          ></div>
          <div
            className="absolute top-1/3 right-1/3 w-1 h-1 bg-emerald-300 rounded-full opacity-40 animate-pulse"
            style={{
              animation: 'float 8s ease-in-out infinite',
              animationDelay: '2s'
            }}
          ></div>
          <div
            className="absolute bottom-1/3 left-1/3 w-1.5 h-1.5 bg-green-300 rounded-full opacity-25 animate-pulse"
            style={{
              animation: 'float 7s ease-in-out infinite',
              animationDelay: '4s'
            }}
          ></div>
        </div>
      </div>

      {/* Component info overlay - Enhanced for 3D */}
      <div className="absolute bottom-4 left-4 right-4 z-10">
        <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-md rounded-xl p-4 border border-white/20 shadow-xl">
          <div className="text-center mb-2">
            <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">3D Terrarium Preview</h3>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="truncate">
              <span className="font-medium">Glass:</span> {selectedComponents.glass?.name || 'None selected'}
            </div>
            <div className="truncate">
              <span className="font-medium">Grass:</span> {selectedComponents.grass?.name || 'None selected'}
            </div>
            <div className="truncate">
              <span className="font-medium">Ground:</span> {selectedComponents.ground?.name || 'None selected'}
            </div>
            <div className="truncate">
              <span className="font-medium">Large Plant:</span> {selectedComponents.largePlant?.name || 'None selected'}
            </div>
            <div className="truncate">
              <span className="font-medium">Rocks:</span> {selectedComponents.rocks?.name || 'None selected'}
            </div>
            <div className="truncate">
              <span className="font-medium">Small Plants:</span> {[
                selectedComponents.smallPlant1?.name,
                selectedComponents.smallPlant2?.name,
                selectedComponents.smallPlant3?.name
              ].filter(Boolean).join(', ') || 'None selected'}
            </div>
          </div>
        </div>
      </div>

      {/* Add custom CSS for floating animation */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          33% { transform: translateY(-10px) rotate(120deg); }
          66% { transform: translateY(5px) rotate(240deg); }
        }
      `}</style>
    </div>
  );
};