import EventName from "../../Config/EventName";
import { Item } from "../../Entity/Item";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import UIListItem from "../../Framework/UI/UIListItem";
import WindowHelper from "../../Helper/WindowHelper";
import GameScene from "../../Scenes/GameScene";
import Global from "../../Utils/Global";
import Loader from "../../Utils/Loader";
import { EmployeeTbl } from "../../tblDataManager/EmployeeTbl";

const { ccclass, property } = cc._decorator;

@ccclass
export default class PlayerIconItem extends UIListItem {
    @property(cc.Sprite) playerIconSp: cc.Sprite = null
    @property(cc.Label) num: cc.Label = null
    @property(cc.Label) nameLabel: cc.Label = null

    state: { id: number, count: number, name: string }
    setState(state: this["state"]) {
        this.state = state
        this.initItem()
    }

    initItem() {
        this.setNum()
        this.setIcon()
        this.setName()
    }

    setName() {
        this.nameLabel.string = this.state.name
    }

    setNum() {
        this.num.string = this.state.count.toString()
    }

    setIcon() {
        const tbl2: EmployeeTbl = GTable.getEmployeeTblById(
            this.state.id
        );
        Loader.loadEmployeeIconImg(tbl2.Img, (img: cc.SpriteFrame) => {
            this.playerIconSp.spriteFrame = img;
        });
    }

    // this.playName.string = Global.s_instance.avatar.playerName;
    // const tbl2: EmployeeTbl = GTable.getEmployeeTblById(
    //     Global.s_instance.avatar.playerIcon
    // );
    // Loader.loadEmployeeIconImg(tbl2.Img, (img: cc.SpriteFrame) => {
    //     this.PlayHeadSp.spriteFrame = img;
    // });
    // //头像框
    // const _tbl = GTable.getMaterialTblById(Global.s_instance.avatar.headFrame);
    // if (_tbl) {
    //     Loader.loadCommonById(_tbl.id, (img: cc.SpriteFrame) => {
    //         this.PlayHeadFrameSp.spriteFrame = img;
    //     });
    // }


}
