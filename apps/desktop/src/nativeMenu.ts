import { Menu, Submenu, MenuItem, PredefinedMenuItem } from '@tauri-apps/api/menu'
import type { MenuBarItem } from './types/menu'

type ActionCallback = (action: string) => void

async function buildItems(items: MenuBarItem['children'], actionRef: { current: ActionCallback }): Promise<any[]> {
  const result: any[] = []
  for (const item of items) {
    if (item.isSeparator) {
      result.push(await PredefinedMenuItem.new({ item: 'Separator' }))
    } else if (item.children) {
      result.push(await Submenu.new({
        text: item.label,
        items: await buildItems(item.children, actionRef),
      }))
    } else {
      result.push(await MenuItem.new({
        id: item.action || item.id,
        text: item.label,
        accelerator: item.shortcut || undefined,
        action: (id) => actionRef.current(id),
      }))
    }
  }
  return result
}

export async function createNativeMenu(
  menuBarItems: MenuBarItem[],
  actionRef: { current: ActionCallback },
): Promise<Menu> {
  const topLevel = await Promise.all(
    menuBarItems.map(async (mb) => {
      const items = await buildItems(mb.children, actionRef)
      return Submenu.new({ text: mb.label, items })
    })
  )
  const menu = await Menu.new({ items: topLevel })
  await menu.setAsAppMenu()
  return menu
}
