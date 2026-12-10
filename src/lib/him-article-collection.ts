import {getCollection} from 'astro:content';
import type {MarkdownInstance} from 'astro';
import {editorialMigrationActive,successorSlugs,readSuccessorMetadata} from './him-article-migration.mjs';
const drafts=import.meta.glob<MarkdownInstance<Record<string,any>>>('../../docs/editorial-drafts/*.md');
const featured=new Set(['internet-plans-under-50','compare-internet-promotions','compare-satellite-home-internet','calculate-household-internet-speed','internet-moving-day-timeline','fiber-or-cable-for-your-household']);
export async function getEditorialPosts(){
 if(!editorialMigrationActive)return (await getCollection('blog')).filter(post=>!post.data.draft);
 const metadata=readSuccessorMetadata();
 return Promise.all(metadata.map(async row=>{
  if(!successorSlugs.includes(row.slug))throw Error('Unexpected editorial slug '+row.slug);
  const load=drafts['../../docs/editorial-drafts/'+row.slug+'.md'];
  if(!load)throw Error('Missing compiled editorial source '+row.slug);
  const module=await load(),fm=module.frontmatter;
  const date=new Date(fm.date),updated=fm.updated?new Date(fm.updated):undefined;
  if(!Number.isFinite(date.valueOf())||(updated&&!Number.isFinite(updated.valueOf()))||fm.title!==row.title||fm.description!==row.description||fm.category!==row.category||!Array.isArray(fm.tags))throw Error('Invalid editorial metadata '+row.slug);
  return {slug:row.slug,data:{...fm,title:row.title,description:row.description,category:row.category,date,updated,author:fm.author||'Home Internet Match Team',tags:fm.tags,featured:featured.has(row.slug),draft:false,faqs:fm.faqs},render:async()=>({Content:module.Content})};
 }));
}
