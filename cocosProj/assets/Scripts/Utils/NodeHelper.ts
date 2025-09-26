export default class NodeHelper {

    /**
    * 更换父节点并保持当前位置
    * 
    */
    static changeParent(node: cc.Node, newParentNode: cc.Node) {
        const worldPos = node.convertToWorldSpaceAR(cc.v2());
        node.parent = newParentNode;
        const newPos = newParentNode.convertToNodeSpaceAR(worldPos);
        node.setPosition(newPos);
    }

    /**
    * 按照目标节点的坐标空间来设置当前节点的坐标
    * 
    */
    static setPosInNodeSpace(node: cc.Node, pos: cc.Vec2, TargetNode: cc.Node) {
        const worldPos = TargetNode.convertToWorldSpaceAR(pos);
        const localPos = node.parent.convertToNodeSpaceAR(worldPos);
        node.setPosition(localPos);
    }

    /**
    * 递归遍历所有子节点，并进行某一操作
    * 
    */
    static TraverseAllChild(node: cc.Node, cb: (node: cc.Node) => void) {
        node.children.forEach(child => {
            cb(child);
            NodeHelper.TraverseAllChild(child, cb);
        })
    }

    static setNodeGray(node: cc.Node) {
        const material = GlobalResource.getGreyMaterial();
        const sp = node.getComponent(cc.Sprite);
        if (sp) {
            sp.setMaterial(0, material);
        }
        NodeHelper.TraverseAllChild(node, (node: cc.Node) => {
            const sp = node.getComponent(cc.Sprite);
            if (sp) {
                if (sp.getMaterial(0)) {
                    sp.setMaterial(0, material);
                }
            }
        })
    }

    static setNodeNormal(node: cc.Node) {
        const material = GlobalResource.getNormalMaterial();
        const sp = node.getComponent(cc.Sprite);
        if (sp) {
            sp.setMaterial(0, material);
        }
        NodeHelper.TraverseAllChild(node, (node: cc.Node) => {
            const sp = node.getComponent(cc.Sprite);
            if (sp) {
                if (sp.getMaterial(0)) {
                    sp.setMaterial(0, material);
                }
            }
        })
    }


}