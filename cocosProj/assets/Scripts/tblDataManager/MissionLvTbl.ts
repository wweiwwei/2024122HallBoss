import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class MissionLvTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**等级*/
	public Level :number;
	/**老板等级*/
	public LevelName :string;
	/**老板等级*/
	public text1 :string;
	/**图标*/
	public Icon :string;
	/**升级文案*/
	public Txt :string;
	/**升级文案*/
	public text2 :string;
	/**建筑等级上限*/
	public FacilityLv :number;
	/**菜谱等级上限*/
	public FomulaLv :number;
	/**老板订单菜品种类数*/
	public BossOrderFormula :number[]=[];
	/**老板订单需求数量*/
	public BossOrderRequire :number[]=[];
	/**饕餮需求种类*/
	public YearBeastFormula :number[]=[];
	/**饕餮需求数量*/
	public YearBeastCount :number[]=[];
	/**解锁条件*/
	public UnlockMission :number[]=[];
	/**升级消耗奖杯*/
	public TrophyRequire :number;
	/**地鼠订单数量*/
	public OrderCount :number[]=[];
	/**地鼠刷新数量上限*/
	public HamsterCount :number;
	/**骑手订单数量*/
	public TakeAwayOrderCount :number[]=[];
	/**解锁层数*/
	public UnlockFloor :number;
	/**解锁建筑ID*/
	public UnlockFacilityId :number[]=[];
	/**材料需求系数(独立乘区)*/
	public MaterialReduce :number;
	/**材料产出系数*/
	public MaterialAdd :number;
	/**奖杯上限*/
	public TrophyMax :number;
	/**员工等级上限*/
	public LevelMax :number;
	/**金币建筑系数*/
	public CoinFacility :number;
	/**天赋点*/
	public SkillPoint :number;
	/**售卖店订单数量*/
	public SalesStationOrderCount :number[]=[];


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.Level=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.LevelName=strs[2];
		}
		
		if(str[3]!=null)
		{
			this.text1=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.Icon=strs[4];
		}
		
		if(str[5]!=null)
		{
			this.Txt=strs[5];
		}
		
		if(str[6]!=null)
		{
			this.text2=strs[6];
		}
		
		if(str[7]!=null)
		{
			this.FacilityLv=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			this.FomulaLv=parseInt(strs[8]);
		}
		
		if(str[9]!=null)
		{
			
			var ss :string[] = strs[9].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.BossOrderFormula.push(parseInt(ss[i]));
			}
		}
		
		if(str[10]!=null)
		{
			
			var ss :string[] = strs[10].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.BossOrderRequire.push(parseInt(ss[i]));
			}
		}
		
		if(str[11]!=null)
		{
			
			var ss :string[] = strs[11].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.YearBeastFormula.push(parseInt(ss[i]));
			}
		}
		
		if(str[12]!=null)
		{
			
			var ss :string[] = strs[12].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.YearBeastCount.push(parseInt(ss[i]));
			}
		}
		
		if(str[13]!=null)
		{
			
			var ss :string[] = strs[13].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.UnlockMission.push(parseInt(ss[i]));
			}
		}
		
		if(str[14]!=null)
		{
			this.TrophyRequire=parseInt(strs[14]);
		}
		
		if(str[15]!=null)
		{
			
			var ss :string[] = strs[15].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.OrderCount.push(parseInt(ss[i]));
			}
		}
		
		if(str[16]!=null)
		{
			this.HamsterCount=parseInt(strs[16]);
		}
		
		if(str[17]!=null)
		{
			
			var ss :string[] = strs[17].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.TakeAwayOrderCount.push(parseInt(ss[i]));
			}
		}
		
		if(str[18]!=null)
		{
			this.UnlockFloor=parseInt(strs[18]);
		}
		
		if(str[19]!=null)
		{
			
			var ss :string[] = strs[19].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.UnlockFacilityId.push(parseInt(ss[i]));
			}
		}
		
		if(str[20]!=null)
		{
			this.MaterialReduce=parseInt(strs[20]);
		}
		
		if(str[21]!=null)
		{
			this.MaterialAdd=parseInt(strs[21]);
		}
		
		if(str[22]!=null)
		{
			this.TrophyMax=parseInt(strs[22]);
		}
		
		if(str[23]!=null)
		{
			this.LevelMax=parseInt(strs[23]);
		}
		
		if(str[24]!=null)
		{
			this.CoinFacility=parseInt(strs[24]);
		}
		
		if(str[25]!=null)
		{
			this.SkillPoint=parseInt(strs[25]);
		}
		
		if(str[26]!=null)
		{
			
			var ss :string[] = strs[26].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.SalesStationOrderCount.push(parseInt(ss[i]));
			}
		}
	}


	public create():MissionLvTbl
	{
		return new MissionLvTbl();
	}
}