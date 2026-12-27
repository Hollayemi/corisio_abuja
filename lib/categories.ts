/**
 * Categories are two levels deep: a parent ("Meat") and the sub-categories under it
 * ("Beef"). The API sends a flat list; this puts each sub-category after its parent.
 */
type Node = { id: string; name: string; parentId?: string | null };

export type TreeCategory<T extends Node> = T & {
  /** "Meat › Beef" for a sub-category, just the name otherwise */
  fullName: string;
  isSub: boolean;
  hasChildren: boolean;
};

export function categoryTree<T extends Node>(list: T[]): TreeCategory<T>[] {
  const ids = new Set(list.map((c) => c.id));
  const top = list.filter((c) => !c.parentId || !ids.has(c.parentId));
  return top.flatMap((parent) => {
    const children = list.filter((c) => c.parentId === parent.id);
    return [
      { ...parent, fullName: parent.name, isSub: false, hasChildren: children.length > 0 },
      ...children.map((c) => ({ ...c, fullName: `${parent.name} › ${c.name}`, isSub: true, hasChildren: false })),
    ];
  });
}
