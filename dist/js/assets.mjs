const root = new URL('../assets/', import.meta.url);
const image = (folder, id, extension = 'webp') => new URL(`${folder}/${id}.${extension}`, root).href;
const refreshedSpecimens = new Set(['dalmatian-stone', 'obsidian', 'pumice', 'muscovite']);

function specimenPhoto(folder, id) {
  const src = image(folder, id);
  return refreshedSpecimens.has(id.replace(/-[abc]$/, '')) ? `${src}?v=2` : src;
}

export const specimenImage = id => specimenPhoto('specimens', id);
export const brokenImage = id => specimenPhoto('broken', id);
export const effectImage = id => image('effects', `effect_${id}`);
export const toolImage = id => image('new_tools', `tool_${id}`);
export const originalTool = id => image('tools', id, 'png');
