import EventName from "../../Scripts/Config/EventName";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import { CLICKLOCK, message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import { ChargeTbl } from "../../Scripts/tblDataManager/ChargeTbl";
import Loader from "../../Scripts/Utils/Loader";

const { ccclass, property, menu } = cc._decorator;
const ColorArr = ["#79D442", "#41BDFE", "#E984F4", "#F5F142"];

@ccclass
@menu("Window/ChargeGiftWindow")
export default class ChargeGiftWindow extends BaseWindow {
	@property(cc.Sprite)
	iconSp: cc.Sprite = null; // 礼包图片 共5个
	@property(cc.Node)
	giftItem: cc.Node = null; // 展示Item
	@property(cc.Label)
	nameLabel: cc.Label = null; // 礼包名字
	@property(cc.Label)
	countLabel: cc.Label = null; // 每日限购
	@property(cc.Label)
	showLabel: cc.Label = null; // 展示钱
	@property(cc.Node)
	btnNode: cc.Node = null; //按钮节点
	@property(cc.Node)
	giftParent: cc.Node = null; // 展示父节点

	@property(cc.Label)
	discountLabel: cc.Label = null; // 折扣
	@property(cc.Label)
	nameLabel2: cc.Label = null; // 礼包名字
	@property(cc.Label)
	dimcountLabel: cc.Label = null; // 钻石

	@property(cc.Label)
	showTipsLabel: cc.Label = null; // 任选其一
	@property(cc.Sprite)
	dimIconSp: cc.Sprite = null; // 钻石
	@property(cc.SpriteFrame)
	dimIcon: cc.SpriteFrame[] = []; // 钻石

	private _giftTbl: ChargeTbl = null;
	public chooseID: number = 0; // 当前选择的ID
	public count: number = 0; // 数量

	private index: number = 0; // 选择
	onShown(args?: any[]) {
		const giftChargeTbls = PlayerManager.s_instance
			.getDiamondChargeTbl()
			.filter(
				(tbl) =>
					tbl.Type === 4 &&
					((tbl.id >= 2011 && tbl.id <= 2014) ||
						(tbl.id >= 2069 && tbl.id <= 2077))
			);
		const tb2 = giftChargeTbls[args[0]];
		this._giftTbl = tb2;
		console.log("tb2:", tb2);
		this.index = args[0];
		let awardArr = [];
		let coefficient = 1;
		if (this._giftTbl.id === 2011 || this._giftTbl.id === 2012) {
			let lv = PlayerManager.s_instance.getLevel();
			coefficient = 1 + lv * 0.5;
		}
		// 增加金币
		if (this._giftTbl.Coin > 0)
			awardArr.push({ id: 0, count: this._giftTbl.Coin });
		// 增加钻石
		if (this._giftTbl.Diamond > 0)
			awardArr.push({ id: 1, count: this._giftTbl.Diamond });
		// 增加材料
		for (let i = 0; i < this._giftTbl.Material.length; i += 2) {
			let _materisl_id = this._giftTbl.Material[i];
			let _materisl_num = this._giftTbl.Material[i + 1];
			awardArr.push({
				id: _materisl_id,
				count: Math.floor(_materisl_num * coefficient),
			});
		}

		for (let i = 0; i < awardArr.length; i++) {
			if (awardArr[i].id === 1) continue;
			this.updateUi(i, awardArr[i].id, awardArr[i].count);
			if (i == awardArr.length - 1) {
				this.chooseUi(1, awardArr[1].id, awardArr[1].count);
			}
		}

		if (args[1]) {
			for (let i = 0; i < awardArr.length; i++) {
				if (awardArr[i].id === 1) continue;
				if (awardArr[i].id == args[1]) {
					this.chooseUi(i, awardArr[i].id, awardArr[i].count);
				}
			}
		}

		if (this.index == 0 || this.index == 1) {
			this.showTipsLabel.string = "gkey_3971";
			this.dimIconSp.spriteFrame = this.dimIcon[0];
		} else {
			this.showTipsLabel.string = "gkey_5823";
			this.dimIconSp.spriteFrame = this.dimIcon[1];
		}

		this.nameLabel.string = `${this._giftTbl.name}`;
		this.dimcountLabel.string = `x${this._giftTbl.Diamond}`;
		// this.btnNode.on(cc.Node.EventType.TOUCH_END, () => {
		//     this.onGiftChargeClicked(this._giftTbl);
		// }, this)
		this.refCharge();
	}

	onHide() { }

	@CLICKLOCK(1)
	onBtnNodeClick() {
		if (!this._giftTbl) {
			return;
		}
		this.onGiftChargeClicked(this._giftTbl);
	}

	private isOne: boolean = false;
	updateUi(index: number, id: number, count: number) {
		let _showItem: cc.Node = null;
		if (!this.isOne) {
			this.isOne = true;
			_showItem = this.giftItem;
		} else {
			_showItem = cc.instantiate(this.giftItem);
			_showItem.parent = this.giftParent;
		}

		let _foodid = GameDataManager.s_instance
			.getConfigPool()
			.getMaterialTblById(id);
		// console.log(_foodid.Image);
		Loader.loadMaterialImg(_foodid.Image, (Image) => {
			_showItem.getChildByName("icon").getComponent(cc.Sprite).spriteFrame =
				Image;
		});

		_showItem
			.getChildByName("iconnamebg")
			.getChildByName("iconnamelayout")
			.getChildByName("iconname")
			.getComponent(cc.Label).string = _foodid.Name;
		_showItem
			.getChildByName("iconnamebg")
			.getChildByName("iconnamelayout")
			.getChildByName("iconnum")
			.getComponent(cc.Label).string = `x${count}`;
		if (this.index == 0 || this.index == 1) {
			this.giftParent.children[index - 1].getChildByName("changebg").active =
				true;
			_showItem.on(
				cc.Node.EventType.TOUCH_END,
				() => {
					this.chooseUi(index, id, count);
				},
				this
			);
		} else {
			this.giftParent.children[index - 1].getChildByName("changebg").active =
				false;
		}
	}

	chooseUi(index: number, id: number, count: number) {
		this.chooseID = id;
		this.count = count;
		for (let i = 0; i < this.giftParent.children.length; i++) {
			this.giftParent.children[i]
				.getChildByName("changebg")
				.getChildByName("gou").active = false;
			this.giftParent.children[i]
				.getChildByName("changebg")
				.getChildByName("change").active = true;
			this.giftParent.children[i].getChildByName("light").active = false;
		}
		if (this.index == 0 || this.index == 1) {
			this.giftParent.children[index - 1]
				.getChildByName("changebg")
				.getChildByName("gou").active = true;
			this.giftParent.children[index - 1]
				.getChildByName("changebg")
				.getChildByName("change").active = false;
			this.giftParent.children[index - 1].getChildByName("light").active = true;
		}
	}

	// @message(EventName.giftBigCharge)
	// giftBigCharge() {
	// // TODO
	// if (this.chooseID && this.count) {
	//     WindowHelper.s_instance.openWnd(WindowName.Congratulation, null, [[{ id: this.chooseID, count: this.count }]]);
	// }
	// this.refCharge();
	// }
	@message(EventName.refcharge)
	refCharge() {
		const shopGiftArr = PlayerManager.s_instance.shopGiftArr;
		// 初始化礼物数据
		this.countLabel.string = LanguageTool.paramAppend("gkey_3970", [(999).toString(), (999).toString()]);
		if (shopGiftArr.length > 0) {
			shopGiftArr.forEach((_s) => {
				if (_s[0] == this._giftTbl.id) {
					// if (_s[1] > 3) {
					// 	_s[1] = 3;
					// }
					this.countLabel.string = LanguageTool.paramAppend("gkey_3970", [(999 - _s[1]).toString(), (999).toString()]);
				}
			});
		}
		this.showLabel.string = this._giftTbl.PriceLabel;
		this.discountLabel.string =
			MultilingualAllCode.Global.common_tip.text_discount;

		if (
			this._giftTbl.name.substring(0, this._giftTbl.name.indexOf("礼包")) != ""
		) {
			this.nameLabel2.string = this._giftTbl.name.substring(
				0,
				this._giftTbl.name.indexOf("礼包")
			);
		}
		if (
			this._giftTbl.name.substring(0, this._giftTbl.name.indexOf("礼盒")) != ""
		) {
			this.nameLabel2.string = this._giftTbl.name.substring(
				0,
				this._giftTbl.name.indexOf("礼盒")
			);
		}
		Loader.loadChargeGiftImg(
			this._giftTbl.PngName,
			(res) => {
				this.iconSp.spriteFrame = res;
			},
			() => { }
		);

		switch (this._giftTbl.id) {
			case 2011:
				this.nameLabel2.node.color = new cc.Color().fromHEX(ColorArr[0]);
				break;
			case 2012:
				this.nameLabel2.node.color = new cc.Color().fromHEX(ColorArr[1]);
				break;
			case 2013:
				this.nameLabel2.node.color = new cc.Color().fromHEX(ColorArr[2]);
				break;
			case 2014:
				this.nameLabel2.node.color = new cc.Color().fromHEX(ColorArr[3]);
				break;
			case 2015:
				this.nameLabel2.node.color = new cc.Color().fromHEX(ColorArr[3]);
				break;
		}

		// for (let i = 0; i < awardArr.length; i++) {
		//     let _nGift = cc.instantiate(this.giftItem);
		//     _nGift.parent = this.giftParent;
		//     _nGift.getChildByName("KnapsackListItem").getComponent(KnapsackListItem).init(awardArr[i].id, awardArr[i].count);
		//     // _nGift.getChildByName("KnapsackListItem").getChildByName("icon").scale = 1;
		//     let _nameLabel = _nGift.getChildByName("showLabel").getComponent(cc.Label);
		//     if (awardArr[i].id < 10) {
		//         if (awardArr[i].id == 0) {
		//             _nameLabel.string = MultilingualAllCode.GameDef.Coin + `x${numToString.s_instance.getNumString(awardArr[i].count)}`;
		//         } else if (awardArr[i].id == 1) {
		//             _nameLabel.string = MultilingualAllCode.GameDef.Diamond + `x${numToString.s_instance.getNumString(awardArr[i].count)}`;
		//         } else if (awardArr[i].id == 2) {
		//             _nameLabel.string = MultilingualAllCode.GameDef.Trophy + `x${numToString.s_instance.getNumString(awardArr[i].count)}`;
		//         }
		//     } else if (GameDataManager.s_instance.getConfigPool().getMaterialTblById(awardArr[i].id)) {
		//         const tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(awardArr[i].id);
		//         _nameLabel.string = `${tbl.Name} x${awardArr[i].count}`;
		//     } else {
		//         const tbl = GameDataManager.s_instance.getConfigPool().getTreasureChestTblById(awardArr[i].id);
		//         _nameLabel.string = `${tbl.Name} x${awardArr[i].count}`;
		//     }
		// }
	}

	onGiftChargeClicked(index: ChargeTbl) {
		const tb2 = index;
		// const giftArr = PlayerManager.s_instance.shopGiftArr;
		// let isTrue = false;
		// for (let i = 0; i < giftArr.length; i++) {
		// 	if (giftArr[i][0] === tb2.id && giftArr[i][1] >= 3) {
		// 		isTrue = true;
		// 	}
		// }

		// if (isTrue) {
		// 	console.log("超出");
		// 	ToastHelper.showTip(MultilingualAllCode.Global.toasttip.timetip3);
		// } else 
		{

			if (this.index == 0 || this.index == 1) {
				let giftChargeTbls = PlayerManager.s_instance
					.getDiamondChargeTbl()
					.filter((tbl) => tbl.Type === 4 && tbl.Material[0] == this.chooseID);
				let _Tbls = giftChargeTbls[giftChargeTbls.length - 1];
				// console.log("giftChargeTbls.idL:", _Tbls);
				PlayerManager.s_instance.chargeDiamond(_Tbls.id);
			} else {
				PlayerManager.s_instance.chargeDiamond(tb2.id);
			}
		}
	}
}
