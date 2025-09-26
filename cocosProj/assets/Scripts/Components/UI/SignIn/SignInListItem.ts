

import { EmployeeExp } from "../../../DataManager/EmployeeManager";
import GameDataManager from "../../../DataManager/GameDataManager";
import PlayerManager from "../../../DataManager/PlayerManager";
import BaseComp from "../../../Framework/UI/BaseComp";
import WindowHelper from "../../../Helper/WindowHelper";
import { SignInTbl } from "../../../tblDataManager/SignInTbl";
import ArrayTool from "../../../Utils/ArrayTool";
import Loader from "../../../Utils/Loader";
import numToString from "../../../Utils/numToString";
import Icon from "../Icon";


const { ccclass, property, menu } = cc._decorator;


@ccclass
export default class SignInListItem extends BaseComp {

    @property(cc.Label)
    dayLabel: cc.Label = null;

    @property(cc.Sprite)
    iconSp: cc.Sprite = null;

    @property(cc.Label)
    countLabel: cc.Label = null;

    @property([cc.SpriteFrame])
    currencyImg: cc.SpriteFrame[] = [];

    @property(cc.Prefab)
    iconItemPrefab: cc.Prefab = null;

    @property(cc.Node)
    completeNode: cc.Node = null;

    private rewardTbl: SignInTbl;;

    init(day: number) {
        if (this.dayLabel) {
            this.dayLabel.string = (day + 1).toString();
        }
        const tbl: SignInTbl = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllSignInTbl())[day];
        this.rewardTbl = tbl;
        if (tbl.rewardID < 10) {
            this.iconSp.spriteFrame = this.currencyImg[tbl.rewardID];
            this.iconSp.node.scale = 90 / this.currencyImg[tbl.rewardID].getRect().height;
            this.countLabel.string = 'x' + numToString.s_instance.getNumString(tbl.rewardCount);
        } else {
            const materialTbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(tbl.rewardID);
            if (materialTbl) {
                if (tbl.rewardID != 30077) {
                    Loader.loadMaterialImg(materialTbl.Image, (img: cc.SpriteFrame) => {
                        this.iconSp.spriteFrame = img;
                    })
                }
                else if (tbl.rewardID == 30077) {
                    Loader.loadRes("resources/Textures/Dialog/FacilityDetail/skin/" + materialTbl.Image, cc.SpriteFrame, (res) => {
                        this.iconSp.spriteFrame = res;
                        // this.iconSp.node.scale = 0.7;
                    });
                }
                this.countLabel.string = 'x' + numToString.s_instance.getNumString(tbl.rewardCount);
            } else {
                const icon = cc.instantiate(this.iconItemPrefab);
                this.iconSp.node.addChild(icon);
                icon.getComponent(Icon).init(tbl.rewardID);
                icon.x = 0;
                icon.scale = 0.75;
                if (day === 6) {
                    icon.y = -25;
                } else {
                    icon.y = -5;
                }
                // Loader.loadEmployeeIconImg(employeeTbl.Img,(img:cc.SpriteFrame)=>{
                //     this.iconSp.spriteFrame = img;
                // })

                this.countLabel.node.active = false;
            }
        }
        const signInDay = PlayerManager.s_instance.getSignInDay();
        if (signInDay > day) {
            this.completeNode.active = true;
        }
    }

    onClick() {
        const EmployeeTbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(this.rewardTbl.rewardID);
        if (EmployeeTbl) {
            const exp = new EmployeeExp(9999999, EmployeeTbl.id);
            WindowHelper.s_instance.openWnd("EmployeePreview", null, [exp]);
        } else {
            WindowHelper.s_instance.openWnd("MaterialDetail", null, [this.rewardTbl.rewardID]);
            // WindowHelper.s_instance.openWnd(WindowName.Congratulation,
            //     null,
            //     [{id:this.rewardTbl.rewardID,count:this.rewardTbl.rewardCount}]
            // );}
        }
    }

}
