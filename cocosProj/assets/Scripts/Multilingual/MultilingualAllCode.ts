import GameDef from "../Config/GameDef";
import GameDataManager from "../DataManager/GameDataManager";
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
/**
 * 代码里面的多语言文字
 * 前缀为脚本名字+key
 * PS:如果多个脚本都用到的则移动到Gload里面作为通用翻译,尽可能只有一个翻译
 * 代码文件由模板文件转换而来 需要添加内容时在模板文件中修改，然后执行转换脚本
 */
export class MultilingualAllCode {
	// 通用翻译
	Global = {
		color: {
			white: "gkey_3145",
			green: "gkey_3146",
			blue: "蓝色",
			purple: "gkey_3147",
			gold: "gkey_3148",
		},
		area_servername: {
			name1: "gkey_3149",
		},
		charge_tip: {
			succ: "gkey_3150",
			fail: "gkey_3151",
			max: "gkey_3152",
		},
		common_tip: {
			lack: "gkey_3153",
			confirm: "gkey_3154",
			cancel: "gkey_3155",
			again: "gkey_3156",
			lock: "gkey_3157",
			can_unlock: "gkey_3158",
			set_succ: "gkey_3159",
			set_fail: "gkey_3160",
			change_succ: "gkey_3161",
			change_fail: "gkey_3162",
			atta: "gkey_3163",
			def: "gkey_3164",
			lack_jewel: "gkey_3165",
			lack_mat: "gkey_3166",
			lack_lv: "gkey_3167",
			lack_precombolv: "gkey_3168",
			lack_diamond: "gkey_3169",
			lack_pinkdiamond: "gkey_3170",
			lack_energy: "gkey_3171",
			lack_activescore: "gkey_3172",
			ad: "gkey_3173",
			make_succ: "gkey_3174",
			count_limit: "gkey_3175",
			text_team: "gkey_3176",
			text_discount: "gkey_3700",
			mul_select: "gkey_3178",
			recv: "gkey_3179",
			recved: "gkey_3180",
			uncondition: "gkey_3181",
			clearance: "gkey_3182",
			challenge: "gkey_3183",
			bet_succ: "gkey_3184",
			bet_fail: "gkey_3185",
			refuse_succ: "gkey_3186",
			join_succ: "gkey_3187",
			towerchallenge: "gkey_4609",
			dailyactive: "gkey_4586",
			remain_time: "gkey_4487",//剩余时间
			free: "gkey_3898",//免费
			remaintime: "gkey_3762",
			unlock_tip: "gkey_5332",
			charge7day: "gkey_5401",
			unlimitTime: "gkey_5402",
			activity_time: "gkey_5668",
			exchange_time: "gkey_5669",
			openRwd: "gkey_5708",//打开奖励
			canchallenge: "gkey_5709",//方可挑战
		},
		facilitidecoratetip: {
			outArea: "gkey_5333",
			conflict: "gkey_5334",
			placeTypeErr: "gkey_5335",
			locked: "gkey_5336",
			full: "gkey_5337",
			unlockPre: "gkey_5338",
		},
		toasttip: {
			oneleast: "gkey_3188",
			unlocktip: "gkey_3189",
			unactivetime: "gkey_3190",
			untasktime: "gkey_3191",
			countmax: "gkey_3192",
			unlockneed: "gkey_3193",
			shoptypeunknow: "gkey_3194",
			selectemployer: "gkey_3195",
			inputnumber: "gkey_3196",
			unrace: "gkey_3197",
			unchangetime: "gkey_3198",
			reqlineupfail: "gkey_3199",
			displayfin: "gkey_3200",
			recvall: "gkey_3201",
			cointip: "gkey_3202",
			needpayforunlock: "gkey_3203",
			needunlock: "gkey_3204",
			recved: "gkey_3205",
			cumulatelvtip: "gkey_3206",
			cumulateunstart: "gkey_3207",
			lack_lv: "gkey_3208",
			itemexchange: "gkey_3209",
			noemail: "gkey_3210",
			techupsucc: "gkey_3211",
			ordersucc: "gkey_3212",
			employerbusy: "gkey_3213",
			nosalesinfo: "gkey_3214",
			betfinish: "gkey_3215",
			noplayerrelation: "gkey_3216",
			refcommentsucc: "gkey_3217",
			selectreward: "gkey_3218",
			selecttip: "gkey_3219",
			dataerr: "gkey_3220",
			commandtip: "gkey_3221",
			uncondition: "gkey_3222",
			timetip: "gkey_3223",
			dailytaskfinish: "gkey_3224",
			nextlverr: "gkey_3225",
			countinput: "gkey_3226",
			unregister: "gkey_3227",
			needheadframe: "gkey_3228",
			headframechangesucc: "gkey_3229",
			drawmax: "gkey_3230",
			givefree: "gkey_3231",
			unlockmissiontip: "gkey_3232",
			exchangemax: "gkey_3233",
			exchangefragmax: "gkey_3234",
			selectfrag: "gkey_3235",
			selectmat: "gkey_3236",
			lackres: "gkey_3237",
			nofacility: "gkey_3238",
			noticeerr: "gkey_3239",
			timetip2: "gkey_3240",
			mincounttip: "gkey_3241",
			maxcounttip: "gkey_3242",
			passtip: "gkey_3243",
			combotip: "gkey_3244",
			combotip2: "gkey_3245",
			chargeunlocktip: "gkey_3246",
			progresstip: "gkey_3247",
			rewardtip: "gkey_3248",
			unlocktip2: "gkey_3249",
			employertip: "gkey_3250",
			operatertip: "gkey_3251",
			unfind: "gkey_3252",
			unlocktip3: "gkey_3253",
			reawrdtip: "gkey_3254",
			unconfig: "gkey_3255",
			recvtip: "gkey_3256",
			loadtip: "gkey_3257",
			racetip: "gkey_3258",
			racecounttip: "gkey_3259",
			cavetip: "gkey_3260",
			cavetip2: "gkey_3261",
			cavetip3: "gkey_3262",
			cavetip4: "gkey_3263",
			lack_employer: "gkey_3264",
			payload: "gkey_3265",
			giveupsucc: "gkey_3266",
			lvmax: "gkey_3267",
			ancienttreetip: "gkey_3268",
			timetip3: "gkey_3269",
			lacktip: "gkey_3270",
			challengetip: "gkey_3271",
			nettip1: "gkey_3272",
			nettip2: "gkey_3273",
			nettip3: "gkey_3274",
			salesstationtip: "gkey_3275",
			tasktip: "gkey_3276",
			activetip: "gkey_3277",
			challengetip2: "gkey_3278",
			mtrReturn: "gkey_5431",
		},
		nettip: {
			nettip1: "gkey_3524",
			nettip2: "gkey_3525",
			nettip3: "gkey_3526",
			nettip4: "gkey_3527",
			nettip5: "gkey_3528",
			nettip6: "gkey_3529",
			nettip7: "gkey_3530",
		},
		employer_state: {
			work: "gkey_3279",
			relax: "gkey_3280",
			explore: "gkey_3281",
			salesstation: "gkey_3282",
			employerinrace: "gkey_3283",
			employerfull: "gkey_3284",
			employerbreak: "gkey_3285",
			employercanntbreak: "gkey_3286",
			lackcommonfrag: "gkey_3287",
			employercanntup: "gkey_3288",

		},
		order: {
			hamster: "gkey_3289",
			boss: "gkey_2156",
			takeaway: "gkey_3291",
		},
		reptext: {
			text1: "gkey_3531",
			text2: "gkey_3532",
			text3: "gkey_3533",
			text4: "gkey_3534",
			text5: "gkey_3535",
			text6: "gkey_3536",
			text7: "gkey_3537",
			text9: "gkey_3538",
			text10: "gkey_3539",
			text11: "gkey_3540",
			text12: "gkey_4756",
			text13: "gkey_3775",//有订单需要xxx_1个
			text14: "gkey_6531",
		},
		toDaytext: "gkey_4587", // 每天(xxx_1/xxx_2)
	};

	MainUI = {
		text1: "gkey_3292",
		text2: "gkey_5311",
		text3: "gkey_5311",
		text4: "gkey_5312",
	}

	SDKManager = {
		text1_rep: "gkey_3293",
	}
	GServer = {
		text1: "gkey_3294",
		text2_rep: "gkey_3295",
	}

	ResetSuccessWindow = {
		text1: "gkey_4937"
	}

	SpringFestivalWindow = {
		text2: "gkey_5026",
		text3: "gkey_5027",
		text4: "gkey_5028",
		text5: "gkey_5029",
	}

	HamsterOrderSumItem = {
		text1: "gkey_5030",
		text2: "gkey_5031",
	}

	ArenaTips_ch = {
		text1: "gkey_5032",
		text2: "gkey_3157",
		text3: "gkey_5033",
		get text4() {
			if (GameDataManager.s_instance.getDateNow() > 1676217599000) return "gkey_5819"
			return "gkey_5034"
		},
		text5: "gkey_3931",
		text6: "gkey_5035",
		text7: "gkey_3933",
		text8: "gkey_5036",
		text9: "gkey_3169",
		text10: "gkey_3242",
		text11: "gkey_3241",
		text12: "gkey_3920",
		text14: "gkey_5037",
		text15: "gkey_3615",
	}

	FriendsWindow = {
		text1: "gkey_3864",
	}

	FriendListItem = {
		text1: "gkey_3628",
		text2: "gkey_5130",
		text3: "gkey_4199",
	}
	RaceTeamWindow = {
		text1: "gkey_5098",
		canInvite: "gkey_5275",
		hasInvite: "gkey_5276",
		inOtherTeam: "gkey_5277",
		levelNotMatch: "gkey_5278",
		inTeam: "gkey_5279",
		blackList: "gkey_5280",
	}

	EnemyWindow = {
		text1: "gkey_5099",
		text2: "gkey_4141",
	}

	EnemyListItem = {
		text1: "gkey_3766",
		text2: "gkey_5129"
	}

	YearBeastWindow = {
		text1: "gkey_4622",
		text2: "gkey_4636",
		text3: "gkey_4634"
	}

	DateTool = {
		text1: "gkey_5100",
		text2: "gkey_5101",
		text3: "gkey_5102",
		text4: "gkey_5103",
	}

	CustomMaterialDetailWindow = {
		text1: "gkey_5128"
	}

	WheelSurfItem = {
		text1: "gkey_3394",
		text2: "gkey_3395",
		text3: "gkey_3396",
	}

	MonthCardWindow = {
		text1: "gkey_5104",
		text2: "gkey_4385",
		text3: "gkey_4386",
	}

	CumulativeRechargeWindow = {
		text1: "gkey_4028",
		text2: "gkey_5125",
	}

	WheelSurf = {
		text1: "gkey_5132",
		text2: "gkey_5131",
		text3: "gkey_5127",
	}

	ArenaChallengeWindow = {
		text1: "gkey_5133",
		text2: "gkey_5134"
	}

	ArenaHistoryListItem = {
		text1: "gkey_5134",
	}

	MineAndRaceShopListItem = {
		text1: "gkey_4320"
	}

	BattleBuffStrBuilder = {
		text1: "gkey_5157",
		text2: "gkey_5158",
		text3: "gkey_5159",
	}

	NegotiationWindow = {
		text1: "gkey_5160",
	}

	RadarTips_ch = {
		text1: "gkey_5161",
		text2: "gkey_5162",
		text3: "gkey_5163",
		text4: "gkey_5164",
		text5: "gkey_5165",
		text6: "gkey_5166",
		text7: "gkey_5167",
		text8: "gkey_5168",
		text9: "gkey_5169",
		text10: "gkey_5170",
		text11: "gkey_5171",
		text12: "gkey_5172",
		text13: "gkey_5173",
		text14: "gkey_5174",
	}

	VideoRewardItem = {
		text1: "gkey_3760",
	}

	ArborDayFreeItem = {
		text1: "gkey_5175", //免費領取
		text2: "gkey_5176", //限购(xxx_1/xxx_2)
		text3: "gkey_5177", //每日限购(xxx_1/xxx_2)
	}

	ArrangeWindow = {
		text1: "gkey_5178"
	}

	BossOrderItem = {
		text1: "gkey_4396"
	}

	ExploreItem = {
		text1: "gkey_5179",
		text2: "gkey_3666",
		text3: "gkey_3667",
		text4: "gkey_3668",
	}

	ExploreMissionNoteWindow = {
		text1: "gkey_5180",
		text2: "gkey_5181",
	}

	TowerChallengeWindow = {
		text1: "gkey_5182"
	}

	AncientTreeWindow = {
		text1: "gkey_4504"
	}

	MinePowerRecoverWindow = {
		text1: "gkey_4359"
	}

	GodLevelItem = {
		text1: 'gkey_5186',
		text2: 'gkey_5187',
		text3: "gkey_5188"
	}
	SaleStationEmployeeWindow = {
		text1: "gkey_5189",
		text2: "gkey_5190",
	}

	ChargeGiftItem = {
		text1: "gkey_3970"
	}

	PeakArenaWindow = {
		text1: "gkey_5191",
		text2: "gkey_5192",
		text3: "gkey_5193",
		text4: "gkey_5194",
		text5: "gkey_5195",
		text6: "gkey_5196",
		text7: "gkey_5197",
		text8: "gkey_5198",
		text9: "gkey_5199",
		text10: "gkey_5200",
		text11: "gkey_5201",
		text12: "gkey_5202",
		text13: "gkey_5203",
		text14: "gkey_5204",
		text15: "gkey_5205"
	}

	PeakArenaPreliminaryWindow = {
		text1: "gkey_5206",
		text2: "gkey_5207",
		text3: "gkey_5208",
		text4: "gkey_5209",
		text5: "gkey_5210",
	}

	PeakArenaRewardWindow = {
		text1: "gkey_5211",
		text2: "gkey_5212",
		text3: "gkey_5213",
		text4: "gkey_5214",
		text5: "gkey_5215",
		text6: "gkey_5216",
		text7: "gkey_5217",
	}

	ChestWindow = {
		text1: "gkey_5218"
	}
	GodUpDetailsWindow = {
		text1: "gkey_5219",
		text2: "gkey_5220"
	}
	Manor = {
		isSetSelectData: "gkey_5859",//是否设置选择对象
		makeFail: "gkey_5222",
		flowerNotEnough: "gkey_5223",
		hasOtherBuilding: "gkey_5224",
		overBuildableArea: "gkey_5225",
		gatherable: "gkey_5233",
		plant0: "gkey_5264",
		plant1: "gkey_5265",
		plant2: "gkey_5266",
		pet0: "gkey_5267",
		pet1: "gkey_5268",
		pet2: "gkey_5269",
		flowerTooMany: "gkey_5270",
		edit: "gkey_3669",
		quitEdit: "gkey_5272",
		greenHouse: {
			sun: {
				t1: "gkey_5317",
				t2: "gkey_5318",
				t3: "gkey_5319",
			},
			dew: {
				t1: "gkey_5320",
				t2: "gkey_5321",
				t3: "gkey_5322",
			},
			blanket: {
				t1: "gkey_5323",
				t2: "gkey_5324",
				t3: "gkey_5325",
			},
			spray: {
				t1: "gkey_5326",
				t2: "gkey_5327",
				t3: "gkey_5328",
			}
		},
		sell: "gkey_5315",
		sellConfirm: "gkey_5316",
		sellConfirmEx: "gkey_5372",
		sellConfirmEx2: "gkey_5373",
		petState: "gkey_5374",
		BouquetState: "gkey_5375",
		releasePet: "gkey_5659",
	}

	TimeRecruitingWindow = {
		text1: "gkey_4604",
		text2: "gkey_5288",
		text3: "gkey_4606"
	}

	MakeListItem = {
		text1: "gkey_4486",
		text2: "gkey_5292",
		text3: "gkey_5293"
	}

	MaterialObtainWidnow = {
		text1: "gkey_4317",
		text2: "gkey_4558",
		text3: "gkey_4318",
	}

	NewbieTaskManager = {
		text1: "gkey_5294"
	}

	RecruitWindow = {
		text1: "gkey_5295",
		text2: "gkey_4523",
		text3: "gkey_4524",
		text4: "gkey_5385",//每日半价
	}

	EmailListItem = {
		text1: "gkey_3638",
		text2: "gkey_5296",
		text3: "gkey_5297",
		text8: "gkey_5298",
		text9: "gkey_4070",
		text10: "gkey_3828",
	}

	EmployeeDetailWindow = {
		text1: "gkey_5299",
		text2: "gkey_5300",
		text3: "gkey_5301",
		text4: "gkey_5302",
		text5: "gkey_5303",
		text6: "gkey_5304",
	}

	TalentEffectView = {
		text1: "gkey_5305",
		text2: "gkey_5306",
	}

	EnemyManager = {
		text1: "gkey_4140"
	}

	FacilityListItem = {
		text1: "gkey_5307",
		text2: "gkey_3343",
	}

	PersonalWindow = {
		text1: "gkey_5308"
	}

	FundHelper = {
		text1: "gkey_5330",
		text2: "gkey_5331",
	}
	NewPlayerRisePackageWindow = {
		text1: "gkey_4412",
		text2: "gkey_5341"
	}

	TakeawayOrderWindow = {
		text1: "gkey_5180",
		text2: "gkey_5181",
		text3: "gkey_5342",
	}

	NewbieTaskWindow = {
		text1: "gkey_5343",
		text2: "gkey_5344"
	}

	SalesStationWindow = {
		text1: "gkey_5345",
		text2: "gkey_5346",
		text3: "gkey_5347",
		text4: "gkey_5348:",
		text5: "gkey_5349",
		text6: "gkey_5350",
		text7: "gkey_5351",
		text8: "gkey_5352",
		text9: "gkey_5353",
		text10: "gkey_5354",
		text11: "gkey_4565",
	}

	SalesStationManager = {
		text1: "gkey_5355",
		text2: "gkey_5356",
		text3: "gkey_5357",
		text4: "gkey_5358",
		text5: "gkey_5359",
		text6: "gkey_5360",
		text7: "gkey_5361",
		text8: "gkey_5362",
		text9: "gkey_5363",
	}

	MissionManager = {
		text1: "gkey_3780",
		text2: "gkey_5364",
		text3: "gkey_4326",
		text4: "gkey_4515",
		text5: "gkey_3394",
		text6: "gkey_5365",
		text7: "gkey_5366",
		text8: "gkey_3545",
		text9: "gkey_3546",
		text10: "gkey_5367",
		text11: "gkey_3549",
		text12: "gkey_5368",
		text13: "gkey_5369",
		text14: "gkey_5370",
		text15: "gkey_3664",
		text16: "gkey_5371",
	}

	PeakArenaBetHistoryListItem = {
		text1: "gkey_5376",
		text2: "gkey_5377",
		text3: "gkey_5378",
		text4: "gkey_5379",
		text5: "gkey_5380",
		text6: "gkey_5381",
		text7: "gkey_5382",
	}

	KnapsackSkinListItem = {
		text1: "gkey_3690",
		text2: "gkey_4583",
	}

	GameDef = {
		MakeLockTips0: "gkey_3296",
		MakeLockTips1: "gkey_3297",
		MakeLockTips2: "gkey_3298",
		LvMakeBuffString: "gkey_3299",
		ToastTips_1: "gkey_3300",
		ToastTips_2: "gkey_3301",
		ToastTips_3: "gkey_3302",
		ToastTips_4: "gkey_3303",
		ToastTips_5: "gkey_3304",
		ToastTips_6: "gkey_3305",
		ToastTips_7: "gkey_3306",
		ToastTips_8: "gkey_3307",
		ToastTips_10: "gkey_3308",
		ToastTips_12: "gkey_3309",
		ToastTips_13: "gkey_3310",
		ToastTips_15: "gkey_3311",
		ToastTips_RewardVideo_1: "gkey_3312",
		ToastTips_Network_2: "gkey_3313",
		ToastTips_Network_10: "gkey_3314",
		ToastTips_bossOrder_6: "gkey_3315",
		ToastTips_bossOrder_7: "gkey_3316",
		ToastTips_Mission_3: "gkey_3317",
		ToastTips_Mission_5: "gkey_3318",
		ToastTips_Mission_6: "gkey_3319",
		ToastTips_Mission_7: "gkey_3320",
		ToastTips_Mission_8: "gkey_3321",
		ToastTips_Employee_1: "gkey_3322",
		ToastTips_Employee_2: "gkey_3323",
		ToastTips_Employee_3: "gkey_3324",
		ToastTips_Employee_4: "gkey_3325",
		ToastTips_Employee_5: "gkey_3326",
		ToastTips_Employee_6: "gkey_3327",
		ToastTips_Employee_7: "gkey_3328",
		ToastTips_Employee_8: "gkey_3329",
		ToastTips_Employee_9: "gkey_3330",
		ToastTips_Employee_10: "gkey_3331",
		ToastTips_Employee_12: "gkey_3332",
		ToastTips_Employee_13: "gkey_3333",
		ToastTips_Employee_14: "gkey_3334",
		ToastTips_Employee_15: "gkey_3335",
		ToastTips_Race_1: "gkey_3336",
		ToastTips_Mine_1: "gkey_3337",
		ToastTips_Mine_2: "gkey_3338",
		ToastTips_Mine_3: "gkey_3339",
		ToastTips_Mine_5: "gkey_3340",
		ToastTips_UnlockLv: "gkey_3341",
		ToastTips_UnlockLv2: "gkey_3342",
		ToastTips_UnlockLv3: "gkey_3343",
		ToastTips_Charge2: "gkey_3344",
		ToastTips_Chest2: "gkey_3345",
		ToastTips_Chest3: "gkey_3346",
		ToastTips_Collection1: "gkey_3347",
		ToastTips_Collection2: "gkey_3348",
		ToastTips_ReplaceHead_1: "gkey_3349",
		ErrorTips_0: "gkey_3350",
		ErrorTips_1: "gkey_3351",
		ErrorTips_2: "gkey_3352",
		ErrorTips_3: "gkey_3353",
		ErrorTips_5: "gkey_3354",
		ErrorTips_6: "gkey_3355",
		ErrorTips_7: "gkey_3356",
		ErrorTips_8: "gkey_3357",
		ErrorTips_9: "gkey_3358",
		ErrorTips_11: "gkey_3359",
		WorkingStr: "gkey_3360",
		RelaxingStr: "gkey_3361",
		ExploringStr: "gkey_3362",
		SalesStationWorkingStr: "gkey_3363",
		WorkingConfirmStr: "gkey_3364",
		RelaxingConfirmStr: "gkey_3365",
		FacilityLevelDesc0: "gkey_3366",
		FacilityLevelDesc1: "gkey_3367",
		FacilityLevelDesc2: "gkey_3368",
		FacilityDetail0: "gkey_3369" + GameDef.DormitoryCapacity,
		FacilityDetail1: "gkey_3370" + GameDef.LargeDormitoryCapacity,
		FacilityDetail2: "gkey_3371",
		FacilityDetail3: "gkey_3372",
		FacilityDetail4: "gkey_3373",
		FacilityDetail5: "gkey_3374",
		FacilityDetail6: "gkey_3375",
		FacilityDetail7: "gkey_3376",
		NetworkConnectTips: "gkey_3377",
		LoadingTips: "gkey_3378",
		HotUpdateTips: "gkey_3379",
		MaxLevel: "gkey_3380",
		NoUpgradeItem: "gkey_3381",
		caveName: "gkey_3382",
		stairName: "gkey_3383",
		monthCardDes: "gkey_3384",
		monthCardtetil: "gkey_3385",
		ToastTips_TalentEffect_1_1: "gkey_3386",
		ToastTips_TalentEffect_1_2: "gkey_3387",
		monthCard1: "gkey_2761",
		monthCard2: "gkey_2762",
		CollectionText: {
			levelUp: "gkey_3388",
			collect: "gkey_3389",
			maxLevel: "gkey_3390",
		},
		BattleStr: {
			facility: "gkey_3391",
			floor: "gkey_3392",
		},
		TenTimesDiamond: "gkey_3393",
		Coin: "gkey_3045",
		Diamond: "gkey_3395",
		Trophy: "gkey_3046",
		CoinDescription: "gkey_3397",
		DiamondDescription: "gkey_3398",
		TrophyDescription: "gkey_3399",
		MineItemStr: {
			bomb: "gkey_3400",
			horizonLaser: "gkey_3401",
			verticalLaser: "gkey_3402",
			power: "gkey_3403",
			point: "gkey_2492",
			resetRequireFloor: "gkey_3405",
		},
		MineWindowStr: {
			autoNotOpen: "gkey_3406",
			autoToClose: "gkey_3407",
			autoToOpen: "gkey_3408",
		},
		MissionDescription: {
			normalOrder: "gkey_3409",
			bossOrder: "gkey_3410",
			riderOrder: "gkey_3411",
			businessTrip: "gkey_3412",
			UnlockLabels: [
				"gkey_3413",
				"gkey_3414",
				"gkey_3415",
				"gkey_3416",
				"gkey_3417",
				"gkey_3418",
			],
			UnlockLabelSplitor: "、",
			UnlockFloorDescription: "gkey_3419",
			FormulaLvLimit: "gkey_3420",
			FacilityLvLimit: "gkey_3421",
		},
		MissionBtnStr_Goto: "gkey_3422",
		MissionBtnStr_Learn: "gkey_3423",
		MissionBtnStr_Get: "gkey_3424",
		NextAttrChangeStr: "gkey_3425",
		NextUnlockFormula: "gkey_3426",
		MaterialShop: {
			freeFresh: "gkey_3427",
			discountStr: "gkey_3428",
		},
		Skill: {
			lock: "gkey_3429",
			lockTip: "gkey_3430",
			// lockTip:"x级突破可解锁此技能"
		},
		formulaLevelDetailStr: {
			1: "gkey_3431",
			2: "gkey_3432",
			3: "gkey_3433",
			4: "gkey_3434",
			5: "gkey_3435",
			6: "gkey_3436",
			7: "gkey_3437",
			8: "gkey_3438",
			9: "gkey_3439",
			10: "gkey_3440",
			11: "gkey_3441",
			12: "gkey_3442",
			13: "gkey_3443",
		},
		exploreBuffStr: {
			produceUp: "gkey_3444",
			specialUp: "gkey_3445",
			Time: "gkey_3446",
			ItemUp: "gkey_3447",
			EventUp: "gkey_3448",
		},
		facilityBuffStr: {
			Capacity: "gkey_3449",
			Critical: "gkey_3450",
			Time: "gkey_3451",
			Produce: "gkey_3452",
			Entertainment: "gkey_3453",
			Work: "gkey_3454",
			Relax: "gkey_3455",
			EndWork: "gkey_3456",
			EndRelax: "gkey_3457",
		},
		arrangeDialogueText: [
			"gkey_3458",
			"gkey_3459",
			"gkey_3460",
		],
		newEmployeeDialogueText: ["gkey_3461", "gkey_3462", "gkey_3463"],
		exploreDialogueText: ["gkey_3464"],
		ErrorTips_Arena_1: "gkey_3465",
		ErrorTips_Arena_2: "gkey_3466",
		ErrorTips_EmployeeChange: "gkey_3467",
		ChargeReShopTip1: "gkey_3468",
		ChargeReShopTip2: "gkey_3469",
		ChargeReShopTip3: "gkey_3470",
		ChargeReShopTip4: "gkey_3471",
		ChargeReShopTip5: "gkey_3472",
		GodStrings: {
			tips_1: "gkey_3473",
			tips_2: "gkey_3474",
			tips_3: "gkey_3475",
			tips_4: "gkey_3476", //神像等级最高级
			tips_5: "gkey_3477", //升级神像材料不足时
			tips_6: "gkey_3478", //升级神像金币不足时
			tips_7: "gkey_3479", //升级幸运物材料不足
			tips_8: "gkey_3480",
			tips_9: "gkey_3481", //合成幸运物时材料不足
			tips_10: "gkey_3675",
		},
		Comp: {
			tips_1: "gkey_3482",
			tips_2: "gkey_3483",
			tips_3: "gkey_3484",
			tips_4: "gkey_3485",
		},
		ToastTips_Employee_CurrentLvMax: "gkey_3486",
		ToastTips_Chest_Unlock: "gkey_3487",
		ToastTips_Charge_Coin_CD: "gkey_3488",

		IsHaveSalesStationWindow: "gkey_5848",//是否拥有该建筑
		GreenHouseNoSeed: "gkey_5849",//培育无种子
	}

	LevelPackageItem = {
		text1: "gkey_3633"
	}

	TimeRecruitingItem = {
		text1: "gkey_3179",
		text2: "gkey_5383",
		text3: "gkey_3180"
	}

	QuantityControlWindow = {
		text1: "gkey_5384"
	}

	ExchangeTaskManager = {
		text1: "gkey_5830"//消耗钻石提示
	}

	CatVendorMandager = {
		text1: "gkey_5830",//消耗钻石提示
		text2: "gkey_5837",//活动结束提示
		text3: "gkey_5837",//按钮点击提示
		catCoinLack: "gkey_5855",//猫币缺少
	}
}

declare global {
	const MultilingualAllCode: MultilingualAllCode;
}
window["MultilingualAllCode"] = new MultilingualAllCode();
