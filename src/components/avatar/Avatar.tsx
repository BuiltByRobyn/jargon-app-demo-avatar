import { useEffect, useRef, useState } from 'react';
import type { AvatarProps } from '../../types/avatar';
import { AvatarSprite } from './AvatarSprite';
import { getBodyViewBox, toDataAttributeId } from './bodyViewBoxes';
import { getAccessoryViewBox } from './accessoryViewBoxes';


async function fetchSymbolContent(symbolId: string): Promise<string | null> {
  try {
    const response = await fetch('/avatar-sprites.svg');
    const svgText = await response.text();
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgText, 'image/svg+xml');
    const symbol = doc.getElementById(symbolId);
    if (!symbol) return null;

    const clonedSymbol = symbol.cloneNode(true) as Element;
    const useElements = clonedSymbol.querySelectorAll('use');

    useElements.forEach(useEl => {
      const href = useEl.getAttribute('xlink:href') || useEl.getAttribute('href');
      if (href && href.startsWith('#')) {
        const refId = href.substring(1);
        const refElement = doc.getElementById(refId);

        if (refElement) {
          const clone = refElement.cloneNode(true) as Element;
          const transform = useEl.getAttribute('transform');
          if (transform) {
            const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            g.setAttribute('transform', transform);
            g.appendChild(clone);
            useEl.replaceWith(g);
          } else {
            useEl.replaceWith(clone);
          }
        }
      }
    });

    return clonedSymbol.innerHTML;
  } catch (error) {
    console.error('Failed to fetch symbol:', error);
    return null;
  }
}

function getSimpleHairPalette(hairColor: string) {
  const palettes: Record<string, { base: string; highlight: string }> = {
    '#512e14': { base: '#512e14', highlight: '#5b3319' },
    '#000000': { base: '#1a1a1a', highlight: '#333333' },
    '#FF6B35': { base: '#FF6B35', highlight: '#FF8856' },
    '#ffba0a': { base: '#ffba0a', highlight: '#FFD147' }
  };
  return palettes[hairColor] || palettes['#512e14'];
}

function InlinedLayer({ spriteId, className, viewBox, dataAttributes }: {
  spriteId: string;
  className: string;
  viewBox: string;
  dataAttributes?: Record<string, string>;
}) {
  const [content, setContent] = useState<string>('');

  useEffect(() => {
    fetchSymbolContent(spriteId).then(result => {
      if (result) setContent(result);
    });
  }, [spriteId]);

  if (!content) return null;

  return (
    <svg
      className={className}
      viewBox={viewBox}
      dangerouslySetInnerHTML={{ __html: content }}
      {...dataAttributes}
    />
  );
}

function ColoredHairLayer({ spriteId, className, viewBox, dataAttributes, hairColor, isFacial = false }: {
  spriteId: string;
  className: string;
  viewBox: string;
  dataAttributes?: Record<string, string>;
  hairColor?: string;
  isFacial?: boolean;
}) {
  const [content, setContent] = useState<string>('');

  useEffect(() => {
    fetchSymbolContent(spriteId).then(result => {
      if (result) {
        const color = hairColor || '#512e14';
        const palette = getSimpleHairPalette(color);

        let coloredContent = result;
        const colorMappings = isFacial ? {
          '#512e14': palette.base,
          '#5b3319': palette.highlight,
          '#602d0b': palette.base
        } : {
          '#512e14': palette.base,
          '#5b3319': palette.highlight
        };

        Object.entries(colorMappings).forEach(([original, replacement]) => {
          const regex = new RegExp(`fill="${original}"`, 'g');
          coloredContent = coloredContent.replace(regex, `fill="${replacement}"`);
        });

        setContent(coloredContent);
      }
    });
  }, [spriteId, hairColor, isFacial]);

  if (!content) return null;

  return (
    <svg
      className={className}
      viewBox={viewBox}
      dangerouslySetInnerHTML={{ __html: content }}
      {...dataAttributes}
    />
  );
}

export function Avatar({ config, size = 100, className = '', renderMode = 'svg' }: AvatarProps) {
  const bodyId = config.expression || config.body || 'body-1';
  const bodyColor = config.bodyColor || '#ffba0a';

  if (renderMode === 'layered') {
    const hairDataId = config.hair ? toDataAttributeId(config.hair, 'hair') : undefined;
    const bodySvgRef = useRef<SVGSVGElement>(null);
    const [bodyContent, setBodyContent] = useState<string>('');

    useEffect(() => {
      fetchSymbolContent(bodyId).then(content => {
        if (content) {
          const BODY_COLOR_CLASSES = [
            'st17', 'st18', 'st19', 'st20', 'st21', 'st22', 'st23', 'st24',
            'st25', 'st26', 'st27', 'st30', 'st31', 'st32', 'st33', 'st34', 'st49'
          ];

          let coloredContent = content;
          BODY_COLOR_CLASSES.forEach(className => {
            const regex = new RegExp(`class="${className}"`, 'g');
            coloredContent = coloredContent.replace(
              regex,
              `class="${className}" fill="${bodyColor}"`
            );
          });

          setBodyContent(coloredContent);
        }
      });
    }, [bodyId, bodyColor]);

    if (!bodyContent) {
      return null;
    }

    return (
      <div className="AvatarSprite">
        <div className="avatar-customization__shape-container">
          <svg
            ref={bodySvgRef}
            className="avatar-layer avatar-layer--shape"
            viewBox={getBodyViewBox(bodyId)}
            dangerouslySetInnerHTML={{ __html: bodyContent }}
          />
        </div>

        {config.shoes && (
          <InlinedLayer
            spriteId={config.shoes}
            className="avatar-layer avatar-layer--shoes"
            viewBox={getAccessoryViewBox(config.shoes)}
            dataAttributes={{ 'data-shoes': toDataAttributeId(config.shoes, 'shoes') }}
          />
        )}

        {config.hair && (
          <ColoredHairLayer
            spriteId={config.hair}
            className="avatar-layer avatar-layer--hair"
            viewBox={getAccessoryViewBox(config.hair)}
            dataAttributes={hairDataId ? { 'data-hair': hairDataId } : undefined}
            hairColor={config.hairColor}
          />
        )}

        {config.facial && (
          <ColoredHairLayer
            spriteId={config.facial}
            className="avatar-layer avatar-layer--feature"
            viewBox={getAccessoryViewBox(config.facial)}
            dataAttributes={{ 'data-facial': toDataAttributeId(config.facial, 'facial') }}
            hairColor={config.hairColor}
            isFacial={true}
          />
        )}

        {config.eyewear && (
          <InlinedLayer
            spriteId={config.eyewear}
            className="avatar-layer avatar-layer--eyewear"
            viewBox={getAccessoryViewBox(config.eyewear)}
            dataAttributes={{ 'data-eyewear': config.eyewear }}
          />
        )}

        {config.headwear && (
          <InlinedLayer
            spriteId={config.headwear}
            className="avatar-layer avatar-layer--headwear"
            viewBox={getAccessoryViewBox(config.headwear)}
            dataAttributes={{ 'data-headwear': config.headwear }}
          />
        )}

        {config.accessories && (
          <InlinedLayer
            spriteId={config.accessories}
            className="avatar-layer avatar-layer--accessories"
            viewBox={getAccessoryViewBox(config.accessories)}
            dataAttributes={{ 'data-accessories': config.accessories }}
          />
        )}

        {config.clothing && (
          <InlinedLayer
            spriteId={config.clothing}
            className="avatar-layer avatar-layer--clothing"
            viewBox={getAccessoryViewBox(config.clothing)}
            dataAttributes={{ 'data-clothing': config.clothing }}
          />
        )}
      </div>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="-20 -20 340 340"
      className={className}
    >
      <use
        href={`/avatar-sprites.svg#${bodyId}`}
        xlinkHref={`/avatar-sprites.svg#${bodyId}`}
        x="30"
        y="60"
        style={{ fill: bodyColor }}
      />

      {config.shoes && (
        <AvatarSprite spriteId={config.shoes} x={30} y={220} />
      )}

      {config.clothing && (
        <AvatarSprite spriteId={config.clothing} x={30} y={110} />
      )}

      {config.hair && (
        <AvatarSprite spriteId={config.hair} x={90} y={30} />
      )}

      {config.facial && (
        <AvatarSprite spriteId={config.facial} x={105} y={120} />
      )}

      {config.eyewear && (
        <AvatarSprite spriteId={config.eyewear} x={80} y={85} />
      )}

      {config.headwear && (
        <AvatarSprite spriteId={config.headwear} x={70} y={5} />
      )}

      {config.accessories && (
        <AvatarSprite spriteId={config.accessories} x={90} y={90} />
      )}
    </svg>
  );
}

export function AvatarExample() {

  return (
    <div>
      
      <Avatar 
        config={{
          body: 'body-2',
          hair: 'hair-3',
          headwear: 'cap',
          clothing: 'orange-vest'
        }} 
        size={100} 
      />
    </div>
  );
}

export const avatarOptions = {
  bodies: [
    'body-1', 'body-2', 'body-3', 'body-4', 'body-5',
    'body-6', 'body-7', 'body-8', 'body-9'
  ],
  expressions: {
    'body-1': ['body-1-h1', 'body-1-h2', 'body-1-h3', 'body-1-h4'],
    'body-2': ['body-2-h1', 'body-2-h2', 'body-2-h3', 'body-2-h4'],
    'body-3': ['body-3-h1', 'body-3-h2', 'body-3-h3', 'body-3-h4'],
    'body-4': ['body-4-h1', 'body-4-h2', 'body-4-h3', 'body-4-h4'],
    'body-5': ['body-5-h1', 'body-5-h2', 'body-5-h3', 'body-5-h4'],
    'body-6': ['body-6-h1', 'body-6-h2', 'body-6-h3', 'body-6-h4'],
    'body-7': ['body-7-h1', 'body-7-h2', 'body-7-h3', 'body-7-h4'],
    'body-8': ['body-8-h1', 'body-8-h2', 'body-8-h3', 'body-8-h4'],
    'body-9': ['body-9-h1', 'body-9-h2', 'body-9-h3', 'body-9-h4']
  },
  hair: ['hair-1', 'hair-2', 'hair-3', 'hair-4', 'hair-5', 'hair-6', 'hair-7'],
  headwear: ['cap', 'hard-hat', 'round-hat', 'round-hat-2', 'round-hat-3', 'orange-mask', 'orange-mask-2'],
  eyewear: ['glasses', 'welding-mask', 'goggles'],
  facial: ['beard-1', 'beard-2', 'beard-3'],
  clothing: ['yellow-vest', 'orange-vest', 'name-tag'],
  shoes: ['shoe-1', 'shoe-2', 'shoe-3'],
  accessories: ['beauty-spot', 'blush', 'lashes-1'],
  bodyColors: [
    '#ffba0a',
    '#ffdf8e', 
    '#ffc8b6', 
    '#f3cfb0', 
    '#bd9f94',
    '#8c5845', 
    '#652a15', 
    '#cbc9b9', 
    '#a29f89', 
    '#8c887a', 
    '#7e7c6b', 
    '#c2c2c2',
    '#616161',
    '#b2bceb',
    '#3953cd',
  ],
  hairColors: [
    '#512e14',
    '#000000',
    '#FF6B35',
    '#ffba0a'
  ]
};

export default Avatar;