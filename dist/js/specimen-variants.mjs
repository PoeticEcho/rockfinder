import { addedCatalog } from './added-catalog.mjs';
import { specimenImage, brokenImage } from './assets.mjs';

// Add a variant only after both images have passed the production checklist.
export const approvedVariants = Object.freeze({
  granite: ['a', 'b', 'c'],
  basalt: ['a', 'b', 'c'],
  sandstone: ['a', 'b', 'c'],
  limestone: ['a', 'b', 'c'],
  quartz: ['a', 'b', 'c'],
  gold: ['a', 'b', 'c'],
  diamond: ['a', 'b', 'c'],
  magnetite: ['a', 'b', 'c'],
  calcite: ['a', 'b', 'c'],
  pyrite: ['a', 'b', 'c'],
  gabbro: ['a', 'b', 'c'],
  gneiss: ['a', 'b', 'c'],
  andesite: ['a', 'b', 'c'],
  marble: ['a', 'b', 'c'],
  talc: ['a', 'b', 'c'],
  gypsum: ['a', 'b', 'c'],
  fluorite: ['a', 'b', 'c'],
  apatite: ['a', 'b', 'c'],
  orthoclase: ['a', 'b', 'c'],
  topaz: ['a', 'b', 'c'],
  corundum: ['a', 'b', 'c'],
  shale: ['a', 'b', 'c'],
  conglomerate: ['a', 'b', 'c'],
  quartzite: ['a', 'b', 'c'],
  mudstone: ['a', 'b', 'c'],
  ...Object.fromEntries(addedCatalog.map(({ id }) => [id, ['a', 'b', 'c']]))
});

export function selectSpecimenVariant(mineral, random = Math.random, catalog = approvedVariants) {
  const options = catalog[mineral.id] ?? [];
  if (!options.length) return mineral;
  const variant = options[Math.floor(random() * options.length)];
  const assetId = `${mineral.id}-${variant}`;
  return { ...mineral, variant, img: specimenImage(assetId), brokenImg: mineral.brokenPhotos === false ? null : brokenImage(assetId) };
}
