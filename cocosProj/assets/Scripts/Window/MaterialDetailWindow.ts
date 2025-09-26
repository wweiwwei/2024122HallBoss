import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import EmployeeManager from "../../Scripts/DataManager/EmployeeManager";
import KnapsackManager from "../../Scripts/DataManager/KnapsackManager";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import Loader from "../../Scripts/Utils/Loader";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/MaterialDetailWindow")
export default class MaterialDetailWindow extends BaseWindow {

    @property(cc.Sprite)
    iconSp: cc.Sprite = null;

    @property(cc.Label)
    NameLabel: cc.Label = null;

    @property(cc.RichText)
    DescriptionRichText: cc.RichText = null;

    @property([cc.SpriteFrame])
    currencyImgs: cc.SpriteFrame[] = [];

    @property(cc.Button)
    composeBtn: cc.Button = null;

    @property(cc.Label)
    count: cc.Label = null;

    @property(cc.Node)
    ContentNode1: cc.Node = null;

    @property(cc.Node)
    ContentNode2: cc.Node = null;

    @property(cc.Sprite)
    iconSp2: cc.Sprite = null;

    @property(cc.Node)
    closeBtn1: cc.Node = null;

    @property(cc.Node)
    closeBtn2: cc.Node = null;

    @property(cc.Label)
    NameLabel2: cc.Label = null;

    @property(cc.Button)
    exchangeBtn: cc.Button = null;

    @property(cc.Sprite)
    iconSp3: cc.Sprite = null;

    @property(cc.Node)
    FragNode: cc.Node = null;

    @property(cc.RichText)
    DescriptionRichText2: cc.RichText = null;

    private id: number = 0;
    public onlyShow = false;//有些材料能够合成，某些展示物品页面不需要具体的合成逻辑。
    onShown(args?: any[]) {
        const id: number = args[0];
        this.id = id;
        this.ContentNode1.active = true;
        this.closeBtn1.active = true;
        this.ContentNode2.active = false;
        this.closeBtn2.active = false;
        this.DescriptionRichText.node.active = true;
        if (args[2]) {
            this.onlyShow = true;
        }
        // 神像物品适配
        const statueTbl = GTable.getStatueItemTblById(id);
        if (statueTbl) {
            let level = 0;
            if (args[1]) level = args[1];
            // const statueQualityTbls: StatueQualityTbl[] = ArrayTool.ObjectToArray(GTable.getAllStatueQualityTbl());
            // statueQualityTbls.reverse().some(tbl => {
            //     if (tbl.level <= 1) {
            //         this.marginSp.spriteFrame = GlobalResource.StatueMarginImgList[tbl.quality];
            //         return true;
            //     }
            //     return false;
            // })
            Loader.loadGodImg(statueTbl.Img, (img: cc.SpriteFrame) => {
                this.iconSp.spriteFrame = img;
            }, () => { });
            if (level == 0) {
                this.DescriptionRichText.string = statueTbl.Products;
            } else {
                this.DescriptionRichText.string = statueTbl.BuffDescription + (statueTbl.ValueType == 0 ? `+${statueTbl.BuffValue[level - 1]}` : `+${statueTbl.BuffValue[level - 1] / 100}%`) + "\n" + statueTbl.Products;
            }

            this.NameLabel.string = statueTbl.Name;
            return;
        }

        if (id < 10) {
            // console.log("id<10")
            this.iconSp.spriteFrame = this.currencyImgs[id];
            this.iconSp.node.scale = 140 / this.currencyImgs[id].getRect().height;
            if (id == 0) {
                this.NameLabel.string = MultilingualAllCode.GameDef.Coin;
                this.DescriptionRichText.string = MultilingualAllCode.GameDef.CoinDescription;
            } else if (id == 1) {
                this.NameLabel.string = MultilingualAllCode.GameDef.Diamond;
                this.DescriptionRichText.string = MultilingualAllCode.GameDef.DiamondDescription;
            } else if (id == 2) {
                this.NameLabel.string = MultilingualAllCode.GameDef.Trophy;
                this.DescriptionRichText.string = MultilingualAllCode.GameDef.TrophyDescription;
            }
        } else if (GTable.getMaterialTblById(id)) {
            // console.log("GTable.getMaterialTblById(id)")
            const tbl = GTable.getMaterialTblById(id);
            console.log("tbl =", tbl)
            if (tbl.Type == 101 || tbl.Type == 13 || tbl.Type == 15 || tbl.Type == 16 || tbl.Type == 201) {
                console.log(1)
                this.ContentNode1.active = false;
                this.closeBtn1.active = false;
                this.ContentNode2.active = true;
                this.closeBtn2.active = true;
                this.NameLabel2.string = tbl.Name;
                this.DescriptionRichText2.node.active = false;
                this.count.node.parent.active = true;

                const storage = GameDef.SystemInclude.serverSettlement ? GModel.knapsack.getStorageById(id) : KnapsackManager.s_instance.getGoodsById(id);
                this.count.string = storage.toString();


                // 合成
                if (tbl.Type == 15 || tbl.Type == 16) {
                    if ((tbl.Type == 15 && !tbl.Comp.includes(NaN)) || (tbl.Type == 16 && !tbl.CompReverse.includes(NaN))) {
                        console.log("tbl.Comp：", tbl.Comp, tbl.Comp.includes(NaN));
                        this.composeBtn.node.active = true;
                    } else {
                        this.composeBtn.node.active = false;
                    }
                    this.FragNode.active = false;
                    this.iconSp3.node.active = true;
                    Loader.loadMaterialImg(tbl.Image, (img: cc.SpriteFrame) => {
                        this.iconSp3.spriteFrame = img;
                    })
                    this.DescriptionRichText2.node.active = true;
                    this.DescriptionRichText2.string = tbl.Description;

                    this.exchangeBtn.node.active = false;
                } else if (tbl.Type == 101) {
                    this.FragNode.active = true;
                    this.iconSp3.node.active = false;
                    let count = GTable.getEmployeeTblById(tbl.EmployeeId).Frag
                    this.count.string = storage + "/" + count[1];

                    let normalMaterial: cc.Material = GlobalResource.getNormalMaterial();
                    let greyMaterial: cc.Material = GlobalResource.getGreyMaterial();
                    if (storage >= count[1]) {
                        this.count.node.color = cc.Color.WHITE;
                        this.composeBtn.getComponent(cc.Button).interactable = true;
                        this.composeBtn.getComponent(cc.Sprite).setMaterial(0, normalMaterial)
                    } else {
                        this.count.node.color = cc.Color.RED;
                        this.composeBtn.getComponent(cc.Button).interactable = false;
                        this.composeBtn.getComponent(cc.Sprite).setMaterial(0, greyMaterial)
                    }
                    Loader.loadEmployeeIconImg(tbl.Image, (img: cc.SpriteFrame) => {
                        this.iconSp2.spriteFrame = img;
                        this.iconSp2.node.scale = 1.5;
                    })

                    if (!this.canComposeEmployee(id)) {
                        this.composeBtn.node.active = false;
                        this.DescriptionRichText2.node.active = true;
                        this.DescriptionRichText2.string = "gkey_5815";
                        this.count.string = storage.toString();
                    } else {
                        this.composeBtn.node.active = true;
                    }

                    this.exchangeBtn.node.active = false;
                } else {
                    this.FragNode.active = false;
                    this.iconSp3.node.active = true;
                    Loader.loadMaterialImg(tbl.Image, (img: cc.SpriteFrame) => {
                        this.iconSp3.spriteFrame = img;
                        this.iconSp3.node.scale = 1;
                    })
                    this.composeBtn.node.active = false;
                    this.exchangeBtn.node.active = true;
                }

            } else {
                if (tbl.Type == 11) {
                    Loader.loadSkinImg(tbl.Image, (img: cc.SpriteFrame) => {
                        this.iconSp.spriteFrame = img;
                        this.iconSp.node.scale = 0.6;
                    }, () => { })
                } else {
                    Loader.loadMaterialImg(tbl.Image, (img: cc.SpriteFrame) => {
                        this.iconSp.spriteFrame = img;
                        // this.iconSp.node.scale = 250 / img.getOriginalSize().height;
                    })
                }
            }
            this.NameLabel.string = tbl.Name;
            this.DescriptionRichText.string = `<color=#1F1711>${LanguageTool.setLabelString(tbl.Description)}</c>`
                .replace("xxx_1", `<color=#1D88E3><b>${LanguageTool.setLabelString(tbl.DescriptionX)}</b></c> `)
                .replace("xxx_2", `<outline color=black width=3><color=#ff9844><b>${LanguageTool.setLabelString(tbl.DescriptionY)}</b></c></outline>`)
        } else {
            console.log("else")
            const tbl = GTable.getTreasureChestTblById(id) || GTable.getIntegralChestTblById(id);
            Loader.loadCommonById(id, (img: cc.SpriteFrame) => {
                this.iconSp.spriteFrame = img;
                this.iconSp.node.scale = 125 / img.getOriginalSize().height;
            })
            this.NameLabel.string = tbl.Name;
            this.DescriptionRichText.string = tbl.Description;
        }
        if (this.onlyShow) {
            this.composeBtn.node.active = false
        }
    }

    onHide() {

    }

    canComposeEmployee(id: number) {
        const tbl = GTable.getMaterialTblById(id);
        const employeeTbl = GTable.getEmployeeTblById(tbl.EmployeeId);
        if (!employeeTbl.Unique) return true;
        if (GameDef.SystemInclude.serverSettlement) {
            return !GModel.employee.employeeList.some(exp => exp.id === tbl.EmployeeId);
        } else {
            const EmployeeList = EmployeeManager.s_instance.getEmployeeList();
            const isHave = EmployeeList.some(exp => exp.getId() === tbl.EmployeeId);
            return !isHave;
        }
    }

    onComposeClick() {
        // ExchangeWindow
        let id = this.id;
        const tbl = GTable.getMaterialTblById(id);
        if (!tbl.Comp.includes(NaN) || tbl.Type === 16) {
            if (tbl.Type === 16) {
                if (!tbl.CompReverse.includes(NaN)) {
                    WindowHelper.s_instance.closeWnd(WindowName.MaterialDetail, () => {
                        WindowHelper.s_instance.openWnd("Comp2Window", null, [tbl]);
                    })
                }
            } else {
                WindowHelper.s_instance.closeWnd(WindowName.MaterialDetail, () => {
                    WindowHelper.s_instance.openWnd("CompWindow", null, [tbl]);
                })
            }
        } else {
            const employeeTbl = GTable.getEmployeeTblById(tbl.EmployeeId)
            let count = employeeTbl.Frag

            if (!this.canComposeEmployee(id)) {
                ToastHelper.showTip("限定员工仅可用碎片合成一个！");
                return;
            }

            WindowHelper.s_instance.closeWnd(WindowName.MaterialDetail, () => {
                if (GameDef.SystemInclude.serverSettlement) {
                    GModel.knapsack.composeEmployeeFrag(id)
                } else {
                    const hasSub = KnapsackManager.s_instance.subGoods(id, count[1]);
                    if (hasSub) {
                        EmployeeManager.s_instance.addEmployeeById(tbl.EmployeeId, true);
                        Dispatcher.dispatchEvent(EventName.updateCompose, [id]);
                    }
                }
            })
        }
    }

    onExchangeClick() {
        let id = this.id;
        const tbl = GTable.getMaterialTblById(id);
        if (tbl && tbl.Type == 101) {
            const quality = GTable.getEmployeeTblById(tbl.EmployeeId).Quality
            if (quality == 4) {
                WindowHelper.s_instance.closeWnd(WindowName.MaterialDetail, () => {
                    WindowHelper.s_instance.openWnd("ExchangeWindow", null, [0, 2, id, 1]);
                })
            } else {
                WindowHelper.s_instance.closeWnd(WindowName.MaterialDetail, () => {
                    WindowHelper.s_instance.openWnd("ExchangeWindow", null, [0, 1, id, 1]);
                })
            }
        }

        if (tbl.Type == 13 || tbl.Type == 201) {
            WindowHelper.s_instance.closeWnd(WindowName.MaterialDetail, () => {
                if (tbl.Comp.length == 1) {
                    WindowHelper.s_instance.openWnd("ExchangeWindow", null, [0, 2, id, tbl.Comp[0]]);
                } else if (tbl.Comp.length == 2) {
                    WindowHelper.s_instance.openWnd("ExchangeWindow", null, [tbl.Comp[0], 2, id, tbl.Comp[1]]);
                }
            })
        }
    }
}
