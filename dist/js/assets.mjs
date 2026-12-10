const root = new URL('../assets/', import.meta.url);
const image = (folder, id, extension = 'webp') => new URL(`${folder}/${id}.${extension}`, root).href;

export const specimenImage = id => image('specimens', id);
export const brokenImage = id => image('broken', id);
export const effectImage = id => image('effects', `effect_${id}`);
export const toolImage = id => image('new_tools', `tool_${id}`);
export const originalTool = id => image('tools', id, 'png');
