import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class MissionRewardTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**阶段*/
	public Level :number;
	/**奖杯需求数量*/
	public TrophyRequire :number;
	/**金币需求数量*/
	public CoinRequire :number;
	/**金币奖励*/
	public CoinReward :number;
	/**钻石奖励*/
	public DiamondReward :number;
	/**奖励道具ID*/
	public ItemId :number[]=[];
	/**奖励道具数量*/
	public ItemCount :number[]=[];
	/**解锁建筑ID*/
	public UnlockFacilityId :number[]=[];
	/**奖励角色*/
	public UnlockEmployee :number[]=[];
	/**解锁层数*/
	public UnlockFloor :number;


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
			this.TrophyRequire=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.CoinRequire=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.CoinReward=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.DiamondReward=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			
			var ss :string[] = strs[6].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.ItemId.push(parseInt(ss[i]));
			}
		}
		
		if(str[7]!=null)
		{
			
			var ss :string[] = strs[7].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.ItemCount.push(parseInt(ss[i]));
			}
		}
		
		if(str[8]!=null)
		{
			
			var ss :string[] = strs[8].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.UnlockFacilityId.push(parseInt(ss[i]));
			}
		}
		
		if(str[9]!=null)
		{
			
			var ss :string[] = strs[9].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.UnlockEmployee.push(parseInt(ss[i]));
			}
		}
		
		if(str[10]!=null)
		{
			this.UnlockFloor=parseInt(strs[10]);
		}
	}


	public create():MissionRewardTbl
	{
		return new MissionRewardTbl();
	}
}