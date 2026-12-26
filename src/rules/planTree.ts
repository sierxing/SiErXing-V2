export interface PlanNode {
  id: number;
  parentId: number | null;
  title: string;
  sortOrder: number;
  done: boolean;
}

export interface TreeNode extends PlanNode {
  children: TreeNode[];
}

/** 把平铺的节点拼成一棵树。nodes 查出来时已经按 sortOrder 排好 */
export function buildPlanTree(nodes: PlanNode[]): TreeNode[] {
  const byId: Record<number, TreeNode> = {};
  for (const n of nodes) byId[n.id] = { ...n, children: [] };

  const roots: TreeNode[] = [];
  for (const n of Object.values(byId)) {
    const parent = n.parentId === null ? undefined : byId[n.parentId];
    if (parent) parent.children.push(n);
    else roots.push(n);
  }
  return roots;
}

/** 这个节点下面做完了几成，0 到 1。只数最底层的任务 */
export function progressOf(node: TreeNode): number {
  const leaves: TreeNode[] = [];
  const walk = (n: TreeNode) => (n.children.length ? n.children.forEach(walk) : leaves.push(n));
  walk(node);
  return leaves.filter((n) => n.done).length / leaves.length;
}
