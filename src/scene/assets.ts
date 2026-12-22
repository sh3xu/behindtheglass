import { SCENE_ASSET_PATHS } from '@/scene/constants'
import type { HandAssets, SceneAssets } from '@/scene/types'

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.decoding = 'async'
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error(`Failed to load scene asset: ${src}`))
    image.src = src
  })
}

export async function loadHandAssets(): Promise<HandAssets> {
  const [handLeft, handRight, handLeftBlur, handRightBlur] = await Promise.all([
    loadImage(SCENE_ASSET_PATHS.handLeft),
    loadImage(SCENE_ASSET_PATHS.handRight),
    loadImage(SCENE_ASSET_PATHS.handLeftBlur),
    loadImage(SCENE_ASSET_PATHS.handRightBlur),
  ])

  return { handLeft, handRight, handLeftBlur, handRightBlur }
}

export async function loadSceneAssets(): Promise<SceneAssets> {
  const [body, hands] = await Promise.all([
    loadImage(SCENE_ASSET_PATHS.body),
    loadHandAssets(),
  ])

  return { body, ...hands }
}
