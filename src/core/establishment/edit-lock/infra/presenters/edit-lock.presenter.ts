import { EditLockEditor } from '@/core/establishment/edit-lock/application/queries/edit-lock.query';
import {
  EditLockHolderOutput,
  EditLockLeaseOutput,
} from '@/core/establishment/edit-lock/application/outputs/edit-lock.output';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class EditLockHolderPresenter {
  @ApiProperty({ description: 'Collaborator ID holding the lock' })
  readonly id: string;

  @ApiProperty({ description: 'Collaborator name holding the lock' })
  readonly name: string;

  @ApiProperty({
    description:
      'True when the lock belongs to the logged collaborator in another tab',
  })
  readonly sameCollaborator: boolean;

  constructor(output: EditLockHolderOutput) {
    this.id = output.id;
    this.name = output.name;
    this.sameCollaborator = output.sameCollaborator;
  }
}

export class AcquireEditLockPresenter {
  @ApiProperty({ description: 'Whether this tab now holds the edit lock' })
  readonly acquired: boolean;

  @ApiPropertyOptional({
    description:
      'When this session first took the lock (only when acquired). Unchanged when the same session re-acquires, meaning nobody else held the item in between',
    type: Date,
  })
  readonly acquiredAt?: Date;

  @ApiPropertyOptional({
    description:
      'When the lock expires if the user stays idle (only when acquired)',
    type: Date,
  })
  readonly idleExpiresAt?: Date;

  @ApiPropertyOptional({
    description: 'Who is editing the item (only when not acquired)',
    type: EditLockHolderPresenter,
  })
  readonly holder?: EditLockHolderPresenter;

  constructor(
    output:
      | ({ acquired: true } & EditLockLeaseOutput)
      | { acquired: false; holder: EditLockHolderOutput },
  ) {
    this.acquired = output.acquired;

    if (output.acquired) {
      this.acquiredAt = output.acquiredAt;
      this.idleExpiresAt = output.idleExpiresAt;
      return;
    }

    this.holder = new EditLockHolderPresenter(output.holder);
  }
}

export class RefreshEditLockPresenter {
  @ApiProperty({
    description: 'When this session first took the lock',
    type: Date,
  })
  readonly acquiredAt: Date;

  @ApiProperty({
    description: 'When the lock expires if the user stays idle',
    type: Date,
  })
  readonly idleExpiresAt: Date;

  constructor(output: EditLockLeaseOutput) {
    this.acquiredAt = output.acquiredAt;
    this.idleExpiresAt = output.idleExpiresAt;
  }
}

export class FindEditLockHolderPresenter {
  @ApiProperty({
    description: 'Who is editing the item, or null when nobody else is',
    type: EditLockHolderPresenter,
    nullable: true,
  })
  readonly holder: EditLockHolderPresenter | null;

  constructor(output: { holder: EditLockHolderOutput | null }) {
    this.holder = output.holder
      ? new EditLockHolderPresenter(output.holder)
      : null;
  }
}

export class EditLockEditorPresenter {
  @ApiProperty({ description: 'Collaborator ID currently editing the item' })
  readonly id: string;

  @ApiProperty({ description: 'Collaborator name currently editing the item' })
  readonly name: string;

  constructor(editor: EditLockEditor) {
    this.id = editor.id;
    this.name = editor.name;
  }
}
