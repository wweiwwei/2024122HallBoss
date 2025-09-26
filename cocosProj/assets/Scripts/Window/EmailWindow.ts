import EmailListItem from "../../Scripts/Components/UI/Email/EmailListItem";
import EventName from "../../Scripts/Config/EventName";
import EmailManager from "../../Scripts/DataManager/EmailManager";
import { message, CLICKLOCK } from "../../Scripts/Framework/Decorator";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";

const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Window/EmailWindow")
export default class EmailWindow extends BaseWindow {
    @property(cc.Node) MainContainer: cc.Node = null;
    @property(cc.Node) BlockNode: cc.Node = null;
    @property(cc.Prefab) EmailListItem: cc.Prefab = null;
    @property(cc.Node) WaitingNode: cc.Node = null;
    @property(cc.Node) ListNode: cc.Node = null;
    @property(cc.Prefab) rewardItemPrefab: cc.Prefab = null;
    @property(cc.Button) allGetBtn: cc.Button = null;
    private emailItems: EmailListItem[] = [];
    onShown(args?: any[]) {
        EmailManager.s_instance.refreshEmail().then(() => {
            this.refEmail();
        });
        this.refRaceInvite()
    }

    onHide() {
        const list = EmailManager.s_instance.getEmail();
        if (list.length === 0) {
            Dispatcher.dispatchEvent(EventName.hideEmailRedDot);
        }
    }

    @message(EventName.refreshEmail)
    refEmail() {
        const emailData = EmailManager.s_instance.getEmail();
        const raceInviteInfo = EmailManager.s_instance.getRaceInvite()
        this.allGetBtn.node.active = emailData.length > 0
        if ((emailData.length + raceInviteInfo.invitations.length) === 0) {
            this.showBlock();
        } else {
            this.showAllEmail();
        }
    }
    @message(EventName.refRaceInviteState)
    refRaceInvite() {
        EmailManager.s_instance.refreshRaceInvite().then(() => {
            this.refEmail();
        });
    }

    showAllEmail() {
        this.ListNode.active = true;
        this.BlockNode.active = false;
        const emailData = EmailManager.s_instance.getEmail();
        this.emailItems.forEach(item => item.node.active = false)
        emailData.forEach((data, idx) => {
            if (!this.emailItems[idx]) {
                const node = cc.instantiate(this.EmailListItem);
                node.parent = this.MainContainer
                this.emailItems[idx] = node.getComponent(EmailListItem)
            }
            this.emailItems[idx].node.active = true
            this.emailItems[idx].init(data.id);
        });
        const raceInviteInfo = EmailManager.s_instance.getRaceInvite()
        raceInviteInfo.invitations.forEach((info, idx) => {
            idx = idx + emailData.length
            if (!this.emailItems[idx]) {
                const node = cc.instantiate(this.EmailListItem);
                node.parent = this.MainContainer
                this.emailItems[idx] = node.getComponent(EmailListItem)
            }
            this.emailItems[idx].node.active = true
            this.emailItems[idx].initRaceInvite(info);
        })
    }

    showBlock() {
        this.ListNode.active = false;
        this.BlockNode.active = true;
    }
    @CLICKLOCK(0.5)
    obtainAllReward() {
        this.WaitingNode.active = true;
        EmailManager.s_instance.obtainAllEmailReward().then(() => {
            this.WaitingNode.active = false;
        }).catch(() => {
            this.WaitingNode.active = false;
        });
        
    }

    @message(EventName.showEmailWaiting)
    showWaiting() {
        this.WaitingNode.active = true;
    }

    @message(EventName.hideEmailWaiting)
    hideWaiting() {
        this.WaitingNode.active = false;
    }

}

