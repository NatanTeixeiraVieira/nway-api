import { Content as TypeContent } from '@/core/personalization/page/application/services/page-content.service';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument } from 'mongoose';

export type PageContentDocument = HydratedDocument<PageContent>;

@Schema({ timestamps: true })
export class PageContent {
  @Prop({
    type: String,
  })
  _id: string;

  @Prop({ required: true, name: 'content', type: mongoose.Schema.Types.Mixed })
  content: TypeContent;
}

export const ContentSchema = SchemaFactory.createForClass(PageContent);
