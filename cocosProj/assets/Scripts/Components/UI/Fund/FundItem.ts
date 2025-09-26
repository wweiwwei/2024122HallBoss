import PropertyManager from "../../../DataManager/PropertyManager";
import WindowHelper from "../../../Helper/WindowHelper";
import KnapsackListItem from "../Knapsack/KnapsackListItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class FundItem extends cc.Component {
    @property(cc.Label)
    dayLabel: cc.Label = null;

    @property(cc.Node)
    ligthNode: cc.Node = null;// 高光

    @property(cc.Node)
    bg: cc.Node = null;

    @property(cc.SpriteFrame)
    bgSf: cc.SpriteFrame[] = [];

    @property(cc.Node)
    quan: cc.Node = null;

    @property(cc.SpriteFrame)
    quanSf: cc.SpriteFrame[] = [];

    @property(cc.Node)
    freeGift: cc.Node = null;

    @property(cc.Node)
    topupParent: cc.Node = null;

    public index: number = null;
    public tb: any = null;
    public ceilDay: number = 0;
    setData(tb: any, index: number, ceilDay: number) {
        this.index = index;
        this.tb = tb;
        this.ceilDay = ceilDay;

        this.dayLabel.string = `${tb.day}`;
        this.updateUi();
    }

    updateUi() {
        // 首先判断是否大于这个天数
        if (this.tb.day < this.ceilDay) {
            this.bg.getComponent(cc.Sprite).spriteFrame = this.bgSf[0];
            this.ligthNode.active = false;
            this.quan.getComponent(cc.Sprite).spriteFrame = this.quanSf[0];
        } else if (this.tb.day == this.ceilDay) {
            // 牛逼哇 今天改变状态了哦
            this.bg.getComponent(cc.Sprite).spriteFrame = this.bgSf[1];
            this.ligthNode.active = true;
            this.quan.getComponent(cc.Sprite).spriteFrame = this.quanSf[1];
        } else {
            // 不状态改变
            this.bg.getComponent(cc.Sprite).spriteFrame = this.bgSf[0];
            this.ligthNode.active = false;
            this.quan.getComponent(cc.Sprite).spriteFrame = this.quanSf[0];
        }

        // 免费奖励的展示
        const freeAwardArr = []; //奖励

        if (this.tb.freeCoin > 0) {
            freeAwardArr.push({ id: 0, count: this.tb.freeCoin });
        }
        if (this.tb.freeDiamond > 0) {
            freeAwardArr.push({ id: 1, count: this.tb.freeDiamond });
        }
        if (this.tb.freeGet.length > 1) {
            for (let i = 0; i < this.tb.freeGet.length; i += 2) {
                let _materisl_id = this.tb.freeGet[i];
                let _materisl_num = this.tb.freeGet[i + 1];
                freeAwardArr.push({ id: _materisl_id, count: _materisl_num });
            }
        }

        // console.log("freeAwardArr", freeAwardArr, this.index);
        this.freeGift.getComponent(KnapsackListItem).init(freeAwardArr[0].id, freeAwardArr[0].count);
        this.freeGift.zIndex = 0;

        var a = PropertyManager.s_instance.get("freeFundChargeData").indexOf(this.tb.id) != -1;

        this.freeGift.getChildByName("round").active = a
        this.freeGift.getChildByName("redTip").active = (PropertyManager.s_instance.get("freeFundChargeData").indexOf(this.tb.id) == -1 && this.tb.day <= this.ceilDay)
        if (this.freeGift.getComponent(cc.Button)) {
            this.freeGift.getComponent(cc.Button).interactable = !(PropertyManager.s_instance.get("freeFundChargeData").indexOf(this.tb.id) == -1 && this.tb.day <= this.ceilDay)
        }
        const topupAwardArr = [];
        if (this.tb.topupCoin > 0) {
            topupAwardArr.push({ id: 0, count: this.tb.topupCoin });
        }
        if (this.tb.topupDiamond > 0) {
            topupAwardArr.push({ id: 1, count: this.tb.topupDiamond });
        }
        if (this.tb.topupGet.length > 1) {
            for (let i = 0; i < this.tb.topupGet.length; i += 2) {
                let _materisl_id = this.tb.topupGet[i];
                let _materisl_num = this.tb.topupGet[i + 1];
                topupAwardArr.push({ id: _materisl_id, count: _materisl_num });
            }
        }

        if (topupAwardArr.length == 1) {
            this.topupParent.children[1].active = false;
            this.topupParent.children[0].getComponent(KnapsackListItem).init(topupAwardArr[0].id, topupAwardArr[0].count);
            if (PropertyManager.s_instance.get("topupFundChargeData").indexOf(this.tb.id) == -1
                && this.tb.day <= this.ceilDay
                && PropertyManager.s_instance.get("isFundCharge") == 1) {
                this.topupParent.children[0].getChildByName("round").active = false;
                this.topupParent.children[0].getChildByName("redTip").active = true;
                if (this.topupParent.children[0].getComponent(cc.Button)) {
                    this.topupParent.children[0].getComponent(cc.Button).interactable = false;
                }
            } else {
                if (PropertyManager.s_instance.get("topupFundChargeData").indexOf(this.tb.id) != -1) {
                    this.topupParent.children[0].getChildByName("round").active = true;
                }
                this.topupParent.children[0].getChildByName("redTip").active = false;
                if (this.topupParent.children[0].getComponent(cc.Button)) {
                    this.topupParent.children[0].getComponent(cc.Button).interactable = true;
                }
            }
        } else {
            this.topupParent.children.forEach((_tN, i) => {
                _tN.active = true;
                _tN.getComponent(KnapsackListItem).init(topupAwardArr[i].id, topupAwardArr[i].count);
                if (PropertyManager.s_instance.get("topupFundChargeData").indexOf(this.tb.id) == -1
                    && this.tb.day <= this.ceilDay
                    && PropertyManager.s_instance.get("isFundCharge") == 1) {
                    _tN.getChildByName("redTip").active = true;
                    _tN.getChildByName("round").active = false;
                    if (_tN.getComponent(cc.Button)) {
                        _tN.getComponent(cc.Button).interactable = false;
                    }
                } else {
                    if (PropertyManager.s_instance.get("topupFundChargeData").indexOf(this.tb.id) != -1) {
                        _tN.getChildByName("round").active = true;
                    }
                    else {
                        _tN.getChildByName("round").active = false;
                    }
                    _tN.getChildByName("redTip").active = false;
                    if (_tN.getComponent(cc.Button)) {
                        _tN.getComponent(cc.Button).interactable = true;
                    }
                }
                _tN.zIndex = 0;
            })
        }
        // console.log("我居然进来了", freeAwardArr, topupAwardArr);

    }

    /**
     * 是否领取了奖励
     */
    isGetAward() {
        if (this.tb.day > this.ceilDay) {
            console.log("还没有到日期呢，你急个d");
            return;
        }

        const awardArr = []; //奖励
        // 检测免费的
        if (PropertyManager.s_instance.get("freeFundChargeData").indexOf(this.tb.id) == -1) {
            if (this.tb.freeCoin > 0) {
                awardArr.push({ id: 0, count: this.tb.freeCoin });
            }
            if (this.tb.freeDiamond > 0) {
                awardArr.push({ id: 1, count: this.tb.freeDiamond });
            }
            if (this.tb.freeGet.length > 1) {
                for (let i = 0; i < this.tb.freeGet.length; i += 2) {
                    let _materisl_id = this.tb.freeGet[i];
                    let _materisl_num = this.tb.freeGet[i + 1];
                    awardArr.push({ id: _materisl_id, count: _materisl_num });
                }
            }

            // 记录
            let oldData = PropertyManager.s_instance.get("freeFundChargeData");
            oldData.push(this.tb.id);
            PropertyManager.s_instance.set("freeFundChargeData", oldData);
        }
        // 检测充值  
        if (PropertyManager.s_instance.get("topupFundChargeData").indexOf(this.tb.id) == -1 && PropertyManager.s_instance.get("isFundCharge") == 1) {
            if (this.tb.topupCoin > 0) {
                for (let i = 0; i < awardArr.length; i++) {
                    awardArr.push({ id: 0, count: this.tb.topupCoin });

                }
            }
            if (this.tb.topupDiamond > 0) {
                awardArr.push({ id: 1, count: this.tb.topupDiamond });
            }
            if (this.tb.topupGet.length > 1) {
                for (let i = 0; i < this.tb.topupGet.length; i += 2) {
                    let _materisl_id = this.tb.topupGet[i];
                    let _materisl_num = this.tb.topupGet[i + 1];
                    awardArr.push({ id: _materisl_id, count: _materisl_num });
                }
            }
            // 记录
            let oldData = PropertyManager.s_instance.get("topupFundChargeData");
            oldData.push(this.tb.id);
            PropertyManager.s_instance.set("topupFundChargeData", oldData);
        }

        if (awardArr.length > 0) {
            this.updateUi();
            WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: awardArr }]);
        } else {
            if (PropertyManager.s_instance.get("freeFundChargeData").indexOf(this.tb.id) != -1) {
                console.log("已经领取了");
            }
        }
    }



}
