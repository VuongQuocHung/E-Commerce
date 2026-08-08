const buildCategoryTree = (categoryList: any, parentId: string) => {
  const tree: any = [];
  categoryList.forEach((item: any) => {
    if(item.parent === parentId) {
      const children = buildCategoryTree(categoryList, item.id);
      tree.push({
        id: item.id,
        name: item.name,
        children: children
      });
    }
  })
  return tree;
}

export default buildCategoryTree;