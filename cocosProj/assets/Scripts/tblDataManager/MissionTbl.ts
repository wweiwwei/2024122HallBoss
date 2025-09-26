import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class MissionTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**图标*/
	public Icon :string;
	/**等级*/
	public Level :number;
	/**领地名称*/
	public LevelName :string;
	/**领地名称*/
	public text1 :string;
	/**品质*/
	public Color :number;
	/**格子编号*/
	public Grid :number[]=[];
	/**前置ID*/
	public Pre :number[]=[];
	/**需求类型*/
	public DemandType :number;
	/**任务条件关联Id*/
	public TargetId :number;
	/**任务需求数量*/
	public Require :number;
	/**需求额外参数*/
	public ExtraRequire :number[]=[];
	/**任务描述*/
	public Description :string;
	/**任务描述*/
	public text2 :string;
	/**解锁菜谱等级*/
	public UnlockFomulaId :number;
	/**解锁建筑ID*/
	public UnlockFacilityId :number[]=[];
	/**奖励角色*/
	public UnlockEmployee :number[]=[];
	/**解锁层数*/
	public UnlockFloor :number;
	/**Buff*/
	public BuffReward :number[]=[];
	/**奖杯需求数量*/
	public TrophyRequire :number;
	/**金币需求数量*/
	public CoinRequire :number;
	/**科技描述*/
	public ScienceDescription :string;
	/**科技描述*/
	public text3 :string;
	/**科技加成描述*/
	public BuffDescription :string;
	/**科技加成描述*/
	public text4 :string;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.Icon=strs[1];
		}
		
		if(str[2]!=null)
		{
			this.Level=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.LevelName=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.text1=strs[4];
		}
		
		if(str[5]!=null)
		{
			this.Color=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			
			var ss :string[] = strs[6].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Grid.push(parseInt(ss[i]));
			}
		}
		
		if(str[7]!=null)
		{
			
			var ss :string[] = strs[7].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Pre.push(parseInt(ss[i]));
			}
		}
		
		if(str[8]!=null)
		{
			this.DemandType=parseInt(strs[8]);
		}
		
		if(str[9]!=null)
		{
			this.TargetId=parseInt(strs[9]);
		}
		
		if(str[10]!=null)
		{
			this.Require=parseInt(strs[10]);
		}
		
		if(str[11]!=null)
		{
			
			var ss :string[] = strs[11].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.ExtraRequire.push(parseInt(ss[i]));
			}
		}
		
		if(str[12]!=null)
		{
			this.Description=strs[12];
		}
		
		if(str[13]!=null)
		{
			this.text2=strs[13];
		}
		
		if(str[14]!=null)
		{
			this.UnlockFomulaId=parseInt(strs[14]);
		}
		
		if(str[15]!=null)
		{
			
			var ss :string[] = strs[15].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.UnlockFacilityId.push(parseInt(ss[i]));
			}
		}
		
		if(str[16]!=null)
		{
			
			var ss :string[] = strs[16].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.UnlockEmployee.push(parseInt(ss[i]));
			}
		}
		
		if(str[17]!=null)
		{
			this.UnlockFloor=parseInt(strs[17]);
		}
		
		if(str[18]!=null)
		{
			
			var ss :string[] = strs[18].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.BuffReward.push(parseInt(ss[i]));
			}
		}
		
		if(str[19]!=null)
		{
			this.TrophyRequire=parseInt(strs[19]);
		}
		
		if(str[20]!=null)
		{
			this.CoinRequire=parseInt(strs[20]);
		}
		
		if(str[21]!=null)
		{
			this.ScienceDescription=strs[21];
		}
		
		if(str[22]!=null)
		{
			this.text3=strs[22];
		}
		
		if(str[23]!=null)
		{
			this.BuffDescription=strs[23];
		}
		
		if(str[24]!=null)
		{
			this.text4=strs[24];
		}
	}


	public create():MissionTbl
	{
		return new MissionTbl();
	}
}