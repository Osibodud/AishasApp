import type { ContentBlock } from '../../lib/validation'
import { FaceMapBlock } from '../face-map'
import { QuizBlock } from '../quizzes'
import { ChecklistBlock, ShadeNotesBlock } from '../shade-notes'
import { SliderBlock } from './blocks/slider-block'
import { StepsBlock } from './blocks/steps-block'
import { TextBlock } from './blocks/text-block'
import { VideoPlaceholder } from './blocks/video-placeholder'

function Block({ block }: { block: ContentBlock }) {
  switch (block.type) {
    case 'text':
      return <TextBlock block={block} />
    case 'steps':
      return <StepsBlock block={block} />
    case 'quiz':
      return <QuizBlock block={block} />
    case 'video':
      return <VideoPlaceholder block={block} />
    case 'faceMap':
      return <FaceMapBlock block={block} />
    case 'checklist':
      return <ChecklistBlock block={block} />
    case 'shadeNotes':
      return <ShadeNotesBlock block={block} />
    case 'slider':
      return <SliderBlock block={block} />
  }
}

export function BlockRenderer({ blocks }: { blocks: ContentBlock[] }) {
  // Blocks are static per module, so index keys are stable.
  return (
    <>
      {blocks.map((block, i) => (
        <Block key={i} block={block} />
      ))}
    </>
  )
}
