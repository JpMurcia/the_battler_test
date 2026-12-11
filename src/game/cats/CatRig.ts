import { Container, Sprite } from 'pixi.js'
import type { AttackType } from '../../engine/types'
import { CAT_ART, CAT_FEET_Y, type CatArt, type CatPartId } from './catArt'
import { CAT_ATTACK, getCatGesture, type CatAttackKind, type CatGesture } from './catGestures'
import { getEnemyGesture } from './enemyGestures'
import { liven } from './catMotion'
import { CAT_TEXTURE_SCALE, type CatFrameId, type CatFrames } from './catTextures'

const HIPS = { x: 150, y: 262 }
/** Alto de referencia del cuerpo, de orejas a pies. */
const BODY_HEIGHT = 284
const POSE_INTERVAL = 1 / 31

/**
 * Gato montado con sus piezas: pies en el origen y 1 de alto. Cada pieza es un sprite con su pivote; solo hay dos capas
 * que se inclinan por la cadera (detrás y delante de las patas), para recorrer los menos nodos posibles.
 */
export class CatRig {
  readonly view = new Container()
  private readonly sprites: Partial<Record<CatFrameId, Sprite>> = {}
  private readonly rear = new Container()
  private readonly front = new Container()
  private readonly attack: CatAttackKind
  private readonly shoulder: { x: number; y: number }
  private readonly grip: { x: number; y: number }
  private readonly body: CatArt['body']
  private readonly headY: number
  private face: CatGesture['face'] | null = null
  private lastPose = -1

  constructor(catId: string, frames: CatFrames) {
    const art = CAT_ART[catId]
    this.body = art.body
    this.attack = CAT_ATTACK[catId]
    this.view.scale.set(1 / BODY_HEIGHT)
    this.view.pivot.set(HIPS.x, CAT_FEET_Y)
    for (const layer of [this.rear, this.front]) {
      layer.pivot.copyFrom(HIPS)
      layer.position.copyFrom(HIPS)
    }
    const pivotOf = (id: CatPartId) => art.parts.find((part) => part.id === id)!.pivot
    const add = (id: CatFrameId, pivot: { x: number; y: number }, parent: Container) => {
      const frame = frames[id]
      if (!frame) return
      const sprite = new Sprite(frame.texture)
      sprite.scale.set(1 / CAT_TEXTURE_SCALE)
      sprite.pivot.set((pivot.x - frame.x) * CAT_TEXTURE_SCALE, (pivot.y - frame.y) * CAT_TEXTURE_SCALE)
      sprite.position.copyFrom(pivot)
      parent.addChild(sprite)
      this.sprites[id] = sprite
    }

    this.view.addChild(this.rear)
    add('tail', pivotOf('tail'), this.rear)
    add('back', pivotOf('back'), this.rear)
    add('armFar', pivotOf('armFar'), this.rear)
    add('legFar', pivotOf('legFar'), this.view)
    add('legNear', pivotOf('legNear'), this.view)
    this.view.addChild(this.front)
    add('body', pivotOf('body'), this.front)
    add('head', pivotOf('head'), this.front)
    add('headEffort', pivotOf('head'), this.front)
    add('headBlink', pivotOf('head'), this.front)
    add('item', pivotOf('item'), this.front)
    add('armNear', pivotOf('armNear'), this.front)
    this.shoulder = pivotOf('armFar')
    this.grip = { x: pivotOf('item').x - this.shoulder.x, y: pivotOf('item').y - this.shoulder.y }
    this.headY = pivotOf('head').y
    this.pose(0, false, 0, true)
  }

  pose(seconds: number, walking: boolean, strike: number, reduced: boolean, type: AttackType = 'Single'): void {
    // 30 posturas por segundo bastan; la posición de la unidad sigue yendo a cada fotograma.
    if (!reduced && Math.abs(seconds - this.lastPose) < POSE_INTERVAL) return
    this.lastPose = seconds
    const base =
      this.body && this.body !== 'biped'
        ? getEnemyGesture(this.body, seconds, walking, strike, reduced, type)
        : getCatGesture(this.attack, seconds, walking, strike, reduced, type)
    // specs/078: aplastar y estirar desde los pies, con arrastre de cola y cabeza.
    const g = liven(base, seconds, walking, strike, reduced)
    this.view.scale.set(g.squashX / BODY_HEIGHT, g.squashY / BODY_HEIGHT)
    this.view.pivot.set(HIPS.x - (this.body ? g.dash : 0), CAT_FEET_Y + g.rise)
    const { sprites, shoulder, grip } = this
    this.rear.rotation = this.front.rotation = g.lean
    this.turn('tail', g.tail)
    this.turn('back', g.back)
    this.turn('legNear', g.legNear)
    this.turn('legFar', g.legFar)
    this.turn('armNear', g.armNear)
    this.turn('armFar', g.armFar)
    if (sprites.armFar) sprites.armFar.x = shoulder.x + g.armX
    if (sprites.item) {
      // El objeto sigue a la mano: gira con el brazo y además sobre sí mismo.
      const x = grip.x + g.itemX
      const y = grip.y + g.itemY
      const cos = Math.cos(g.armFar)
      const sin = Math.sin(g.armFar)
      sprites.item.rotation = g.armFar + g.item
      sprites.item.position.set(shoulder.x + g.armX + x * cos - y * sin, shoulder.y + x * sin + y * cos)
    }
    if (g.face !== this.face) {
      this.face = g.face
      if (sprites.head) sprites.head.visible = g.face === 'neutral'
      if (sprites.headEffort) sprites.headEffort.visible = g.face === 'effort'
      if (sprites.headBlink) sprites.headBlink.visible = g.face === 'blink'
    }
    const head = g.face === 'effort' ? sprites.headEffort : g.face === 'blink' ? sprites.headBlink : sprites.head
    if (head) {
      head.rotation = g.head
      head.y = this.headY + g.headY
    }
  }

  destroy(): void {
    // Las texturas son compartidas: solo se destruyen los nodos.
    if (!this.view.destroyed) this.view.destroy({ children: true, texture: false, textureSource: false })
  }

  private turn(id: CatPartId, rotation: number): void {
    const sprite = this.sprites[id]
    if (sprite) sprite.rotation = rotation
  }
}
