import GameDef from "../Config/GameDef";
import GameDataManager from "../DataManager/GameDataManager";
import SkinManager from "../DataManager/SkinManager";
import { SkillsTbl } from "../tblDataManager/SkillsTbl";
import ArrayTool from "./ArrayTool";
import Loader from "./Loader";

export default class UIHelper {

    /**
     * @param ParentNode Label的父节点
     * @param str Label文字的列表，空默认为""
     * @param color 可选，Label文字的颜色，空或者null则不改变颜色
    */
    public static setMultiPartLabel(ParentNode: cc.Node, str: string[], color?: cc.Color[]) {
        const LabelNodes = ParentNode.children;
        LabelNodes.forEach((node, index) => {
            const Lbl = node.getComponent(cc.Label);
            if (str[index]) {
                Lbl.string = str[index];
            } else {
                Lbl.string = "";
            }
            if (color) {
                if (color[index]) {
                    node.color = color[index];
                }
            }
        })
    }

    /**
     * @param str 要分割的字符串
     * @param splitor 需要分割识别的字符
     * @param color 分割识别的字符对应的颜色
     * @param defaultColor 其他字符的默认颜色
    */
    public static stringSplit(str: string, splitor: string[], colors: cc.Color[], defaultColor: cc.Color) {
        const strRes: string[] = [];
        let tempSubStr: string = "";
        const colorRes: cc.Color[] = [];

        str.split("").forEach(char => {
            const isMatch = splitor.some((splitChar, index) => {
                if (splitChar === char) {
                    if (tempSubStr.length > 0) {
                        strRes.push(tempSubStr);
                        colorRes.push(defaultColor);
                        tempSubStr = "";
                    }
                    strRes.push(splitChar);
                    colorRes.push(colors[index]);
                    return true;
                }
                return false;
            })
            if (!isMatch) {
                tempSubStr += char;
            }
        })

        if (tempSubStr.length > 0) {
            strRes.push(tempSubStr);
            colorRes.push(defaultColor);
        }

        return {
            string: strRes,
            color: colorRes
        }
    }

    /**
     * @param node 子节点
     * @param padding 需要与父节点调整的间距
     * 目前是技能详情专用，通用需要再做调整
    */
    public static paddingParentNode(node: cc.Node, padding: number) {
        const parent = node.parent;
        parent.height = node.height + padding * 2;
        parent.width = node.width + padding * 2;
        node.x = 0;
        node.y = padding;
    }

    public static bindButtonHandler(btn: cc.Button, targetNode: cc.Node, targetComponentName: string, handleFuncName: string, customEventData: string) {
        btn.transition = cc.Button.Transition.SCALE;
        btn.duration = 0.1;
        btn.zoomScale = 0.9;
        const handler = new cc.Component.EventHandler();
        handler.handler = handleFuncName;
        handler.target = targetNode;
        handler.component = targetComponentName;
        handler.customEventData = customEventData;
        btn.clickEvents.push(handler);
    }

    public static getSkillDesc(tbl: SkillsTbl) {
        let t1 = LanguageTool.setLabelString(tbl.Description[0])
        let t2 = t1.replace("xxx_1", LanguageTool.setLabelString(tbl.Description[1]))
        let t3 = t2.replace("xxx_2", LanguageTool.setLabelString(tbl.Description[2]))
        return t3
        // return LanguageTool.setLabelString(tbl.Description[0]).replace("xxx_1", tbl.Description[1]).replace("xxx_2", tbl.Description[2]);
    }

    public static updateGlobalSkin() {
        cc.director.getScene().children.forEach(m => {
            for (let i = 0; i < m.children.length; i++) {
                if (m.children[i].name == "GameScene") {
                    this.updateChildren(m.children[i]);
                    return;
                }
            }
        })
    }

    public static updateChildren(k: cc.Node) {
        let num = k.childrenCount; // 有可能等于0
        while (num > 0) {
            num -= 1;
            let _n = k.children[num];
            if (_n == undefined) {
                return;
            }
            this.updateFunction(_n);
            if (_n.childrenCount > 0) {
                this.updateChildren(_n);
            }
        }
        this.updateFunction(k);
    }

    private static updateFunction(k: cc.Node) {
        if (k.getComponent(cc.Sprite)) {
            let _spriteFrame = k.getComponent(cc.Sprite).spriteFrame;
            if (_spriteFrame && GameDef.GlobalSiknName.has(`${_spriteFrame.name}`)) {
                let globalSkinUse = SkinManager.s_instance.getGlobalSkin();
                let globalSkinData = GameDataManager.s_instance.getConfigPool().getMaterialTblById(globalSkinUse.id);
                Loader.loadRes(`resources/Textures/GameTextures/MainBackground/${globalSkinData.Image}/${_spriteFrame.name}`, cc.SpriteFrame, (res) => {
                    k.getComponent(cc.Sprite).spriteFrame = res;
                })
            }
        }
    }

}