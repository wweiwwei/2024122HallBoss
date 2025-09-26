import EventName from "../../../Config/EventName";
import GameDef from "../../../Config/GameDef";
import GameDataManager from "../../../DataManager/GameDataManager";
import KnapsackManager from "../../../DataManager/KnapsackManager";
import NewBossOrderManager from "../../../DataManager/NewBossOrderManager";
import { message } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";
import ActivityHelper from "../../../Helper/Activitys/ActivityHelper";
import DateTool from "../../../Utils/DateTool";
import Loader from "../../../Utils/Loader";
import numToString from "../../../Utils/numToString";
import BossOrderRequireItem from "./BossOrderRequireItem";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu('Comps/BossOrder/BossOrderItem')
export default class BossOrderItem extends BaseComp {

    @property(cc.Node)
    MainNode: cc.Node = null;

    @property(cc.Node)
    WaitNode: cc.Node = null;

    @property(cc.Node)
    RequireContentNode: cc.Node = null;

    @property(cc.Prefab)
    RequirePrefab: cc.Prefab = null;

    @property(cc.Sprite)
    IconSp: cc.Sprite = null;

    @property(cc.Node)
    NameNode: cc.Node = null;

    @property(cc.Node)
    PriceUpNode: cc.Node = null;

    @property(cc.Label)
    PriceUpLabel: cc.Label = null;

    @property(cc.Label)
    PriceLabel: cc.Label = null;

    @property(cc.Label)
    timeLabel: cc.Label = null;

    @property(cc.ProgressBar)
    timeProgressBar: cc.ProgressBar = null;

    private index: number;
    private remainTime: number;
    private requireItems: BossOrderRequireItem[] = [];

    init(index: number) {
        this.index = index;
        this.refBossOrder();
    }

    @message([EventName.refNewBossOrder])
    refBossOrder() {
        const data = NewBossOrderManager.s_instance.getBossOrderData().orders[this.index];
        if (!data) {
            this.MainNode.active = false;
            this.WaitNode.active = true;
            this.remainTime = DateTool.getTodayRemainTime(GameDataManager.s_instance.getPerformTime());
            this.refTime(DateTool.OneDay);
            this.unscheduleAllCallbacks();
            this.schedule(() => {
                this.remainTime -= 1000;
                if (this.remainTime < 0) {
                    this.unscheduleAllCallbacks();
                    NewBossOrderManager.s_instance.checkIsNextDay();
                    this.refBossOrder();
                } else {
                    this.refTime(DateTool.OneDay);
                }
            }, 1);
        } else {
            if (data.stamp > GameDataManager.s_instance.getPerformTime()) {
                this.MainNode.active = false;
                this.WaitNode.active = true;
                this.remainTime = data.stamp - GameDataManager.s_instance.getPerformTime();
                this.refTime(GameDef.BossOrderConfig.Interval * 1000);
                this.unscheduleAllCallbacks();
                this.schedule(() => {
                    this.remainTime -= 1000;
                    if (this.remainTime < 0) {
                        this.unscheduleAllCallbacks();
                        this.refBossOrder();
                    } else {
                        this.refTime(GameDef.BossOrderConfig.Interval * 1000);
                    }
                }, 1);
            } else {
                this.MainNode.active = true;
                this.WaitNode.active = false;
                this.unscheduleAllCallbacks();
                // 刷新头像，名字
                const EmployeeTbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(data.employeeId);
                this.rollLabel(LanguageTool.paramAppend(MultilingualAllCode.BossOrderItem.text1, [EmployeeTbl.Name]));
                Loader.loadEmployeeIconImg(EmployeeTbl.Img, (sp: cc.SpriteFrame) => {
                    this.IconSp.spriteFrame = sp;
                });
                // 是否涨价
                this.PriceUpNode.active = data.priceUp > 0.001;
                this.PriceUpLabel.string = `+${data.priceUp}%`;
                // 价格标签
                this.PriceLabel.string = numToString.s_instance.getNumString(NewBossOrderManager.s_instance.getOrderPrice(this.index));
                // 需求组件更新
                this.refItems();
            }
        }
    }

    @message(EventName.refStorage)
    refItems() {
        const data = NewBossOrderManager.s_instance.getBossOrderData().orders[this.index];
        if (!data) return;
        // 销毁多余的节点
        if (data.require.length > this.requireItems.length) {
            for (let i = data.require.length; i < this.requireItems.length; i++) {
                this.requireItems[i].node.destroy();
            }
            this.requireItems.splice(data.require.length, this.requireItems.length - data.require.length);
        }
        // 节点更新
        data.require.forEach((item, index) => {
            if (!this.requireItems[index]) {
                const itemNode = cc.instantiate(this.RequirePrefab);
                this.RequireContentNode.addChild(itemNode);
                this.requireItems[index] = itemNode.getComponent(BossOrderRequireItem);
            }
            this.requireItems[index].init(this.index, index);
        })
        // 节点位置调整
        if (data.require.length === 1) {
            this.requireItems[0].node.setPosition(cc.v2(-50, -25));
        } else if (data.require.length === 2) {
            this.requireItems[0].node.setPosition(cc.v2(-120, -25));
            this.requireItems[1].node.setPosition(cc.v2(20, -25));
        } else if (data.require.length === 3) {
            this.requireItems[0].node.setPosition(cc.v2(-50, 25));
            this.requireItems[1].node.setPosition(cc.v2(-120, -78));
            this.requireItems[2].node.setPosition(cc.v2(20, -78));
        } else if (data.require.length === 4) {
            this.requireItems[0].node.setPosition(cc.v2(-120, 25));
            this.requireItems[1].node.setPosition(cc.v2(20, 25));
            this.requireItems[2].node.setPosition(cc.v2(-120, -78));
            this.requireItems[3].node.setPosition(cc.v2(20, -78));
        }
    }

    refTime(total: number) {
        this.timeLabel.string = DateTool.formatMillisecondTohhmmss(this.remainTime);
        this.timeProgressBar.progress = 1 - this.remainTime / total;
    }

    onClick() {
        const data = NewBossOrderManager.s_instance.getBossOrderData().orders[this.index];
        if (data) {
            if (GameDataManager.s_instance.getPerformTime() >= data.stamp) {
                NewBossOrderManager.s_instance.finishOrder(this.index);
                // 活动道具
                let activity = ActivityHelper.s_instance.activityDailyGatherCount(3);
                if (activity) {
                    activity.forEach((m) => {
                        if (m.count > 0) {
                            KnapsackManager.s_instance.addGoods(m.id, m.count);
                            ActivityHelper.s_instance.saveActivityDailyGather(m.count, m.ActivityEnum);
                        }
                    })
                }
            }
        }

    }

    rollLabel(str) {
        const newsLabel = this.NameNode.children.map(node => node.getComponent(cc.Label));
        newsLabel.forEach(label => label.string = LanguageTool.setLabelString(str));
        this.scheduleOnce(() => {
            if (newsLabel[0].node.width <= 192) {
                newsLabel[1].node.active = false;
                return;
            }

            const duration = str.length / 2;
            const plusDistance = 250;
            newsLabel[0].node.x = newsLabel[0].node.width / 2 + plusDistance;
            newsLabel[1].node.x = newsLabel[0].node.width / 2 + plusDistance;
            const Tween1 = cc.tween(newsLabel[0].node).by(duration, { x: -newsLabel[0].node.width - plusDistance * 2 }).call(() => {
                newsLabel[0].node.x = newsLabel[0].node.width / 2 + plusDistance;
            });
            const Tween2 = cc.tween(newsLabel[1].node).by(duration, { x: -newsLabel[1].node.width - plusDistance * 2 }).call(() => {
                newsLabel[1].node.x = newsLabel[1].node.width / 2 + plusDistance;
            });
            this.scheduleOnce(() => {
                cc.tween(newsLabel[0].node).repeatForever(Tween1).start();
            }, 0.1)
            this.scheduleOnce(() => {
                cc.tween(newsLabel[1].node).repeatForever(Tween2).start();
            }, duration / 2 + 0.1)
        }, 0.1)
    }
}
