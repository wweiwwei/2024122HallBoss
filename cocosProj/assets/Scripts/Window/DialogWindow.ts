import EventName from "../../Scripts/Config/EventName";
import ForceGuideManager from "../../Scripts/DataManager/ForceGuideManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import GuidanceManager from "../../Scripts/DataManager/GuidanceManager";
import PropertyManager from "../../Scripts/DataManager/PropertyManager";
import { message } from "../../Scripts/Framework/Decorator";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import { DialogueTbl } from "../../Scripts/tblDataManager/DialogueTbl";
import Global from "../../Scripts/Utils/Global";
import Loader from "../../Scripts/Utils/Loader";
import ForceGuideManorManager from "../DataManager/ForceGuideManorManager";
import SDKManager from "../DataManager/SDKManager";
import WindowName from "./WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/DialogWindow")
export default class DialogWindow extends BaseWindow {
    @property([cc.Node])
    dialogNodes: cc.Node[] = [];

    @property([cc.Node])
    roleNodes: cc.Node[] = [];

    @property([cc.Color])
    roleColors: cc.Color[] = [];

    @property(cc.Float)
    showSpeed: number = 0.2;

    @property(cc.Prefab) miniGame: cc.Prefab = null;

    private tbl: DialogueTbl;
    // private curDialogueTbl:DialogueDetailTbl;
    private index: number = 0;
    private strIdx: number = 0;
    private timer: number = 0;
    private curLbl: cc.Label;

    initOnLoad() {
        this.roleNodes.forEach(node => node.scale = 0.9);
    }

    onShown(args?: any[]) {
        let id: number = args[0];
        this.tbl = GameDataManager.s_instance.getConfigPool().getDialogueTblById(id);
        SDKManager.s_instance.onEvent("Dialogue", { content: LanguageTool.setLabelString(this.tbl.Content[this.index]) })
        this.curLbl = this.dialogNodes[1].getComponent(cc.Label);
        console.log(Global.s_instance.serverData);

        if (PropertyManager.s_instance.get("isOpenNewMiniGame")) {
            this.node.children.forEach(m => {
                m.active = false;
            })
            console.log("小游戏");
            // 打开小游戏
            let mini = cc.instantiate(this.miniGame);
            cc.find("Canvas").addChild(mini);
        } else {
            console.log("1111");
            this.showDialog();
        }
    }

    @message(EventName.skipGuide)
    skipGuide() {
        this.node.children.forEach(m => {
            m.active = true;
        })
        this.showDialog();
    }

    popUp(showFunc?: Function) {
        if (showFunc) {
            showFunc()
        }
    }

    showDialog() {
        // this.curDialogueTbl = GameDataManager.s_instance.getConfigPool().getDialogueDetailTblById(this.tbl.DialogueId[this.index]);
        this.strIdx = 0;
        this.timer = 0;
        this.curLbl.string = "";

        if (this.tbl.Count == 2) {
            this.roleNodes.forEach((node, index) => {
                const scale = index == this.tbl.RoleId[this.index] ? 1.1 : 0.9;
                const color = index == this.tbl.RoleId[this.index] ? this.roleColors[0] : this.roleColors[1];
                node.active = true;

                let idx = this.tbl.RoleId.findIndex(role => role == index);
                if (index === this.tbl.RoleId[this.index]) {
                    Loader.loadDialogImg(this.tbl.Images[this.index], (spr) => {
                        node.getComponent(cc.Sprite).spriteFrame = spr;
                    })
                }
                cc.tween(node)
                    .to(0.2, { scale, color })
                    .start();
            });
        } else {
            this.roleNodes.forEach(node => node.active = false);
            this.roleNodes[this.tbl.RoleId[this.index]].active = true;
            Loader.loadDialogImg(this.tbl.Images[this.index], (spr) => {
                this.roleNodes[this.tbl.RoleId[this.index]].getComponent(cc.Sprite).spriteFrame = spr;
            })
        }

        this.dialogNodes[0].scaleX = this.tbl.RoleId[this.index] == 0 ? 1 : -1;
    }

    onHide() {
        if (this.tbl.Guide.length > 1) {
            GuidanceManager.s_instance.addGuidance(this.tbl.Guide);
        }
        Dispatcher.dispatchEvent(EventName.closeDialogueWindow);
    }

    update(dt) {
        if (PropertyManager.s_instance.get("isOpenNewMiniGame")) return;
        let str = LanguageTool.setLabelString(this.tbl.Content[this.index]);
        if (str == null
            || this.strIdx >= str.length) return;

        this.timer += dt;
        if (this.timer > this.showSpeed) {
            this.timer = 0;
            this.strIdx++;
            this.curLbl.string = str.substr(0, this.strIdx);
        }

    }

    onClicked() {
        let str = LanguageTool.setLabelString(this.tbl.Content[this.index]);
        if (str) {
            if (this.strIdx >= str.length) {
                this.index++;
                SDKManager.s_instance.onEvent("Dialogue", { content: LanguageTool.setLabelString(this.tbl.Content[this.index]) })
                if (this.index >= this.tbl.RoleId.length) {
                    WindowHelper.s_instance.closeWnd(WindowName.Dialog, () => {
                        ForceGuideManager.s_instance.checkShowGuide(`2`, this.tbl.id.toString());
                        ForceGuideManorManager.s_instance.checkShowGuide(`2`, this.tbl.id.toString());
                    });

                } else {
                    this.showDialog();
                }
            } else {
                this.strIdx = str.length;
                this.curLbl.string = str;
            }
        } else {
            WindowHelper.s_instance.closeWnd(WindowName.Dialog, () => {
                ForceGuideManager.s_instance.checkShowGuide(`2`, this.tbl.id.toString());
                ForceGuideManorManager.s_instance.checkShowGuide(`2`, this.tbl.id.toString());
            });

        }

    }
}