import { Injectable } from '@angular/core';
import { v4 as uuidv4 } from 'uuid';
import { FormBlock, BlockType } from '../models/form.schema';
import { BLOCK_DEFINITIONS } from '../registry/block-definition.registry';

@Injectable({
  providedIn: 'root',
})
export class BlockFactoryService {
  createBlock(type: BlockType, parentPageId: string): FormBlock {
    const definition = BLOCK_DEFINITIONS[type];
    return {
      id: `block_${uuidv4()}`,
      type,
      parentPageId,
      content: { label: definition.label },
      properties: definition.createDefaultProperties(),
    };
  }
}
