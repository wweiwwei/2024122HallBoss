import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class StatueRankExpTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**神像id*/
	public StatueId :number;
	/**阶数*/
	public Rank :number;
	/**需要的经验值*/
	public Exp :number;
	/**解锁的等级*/
	public UnlockLv :number;
	/**属性比例（万分比）*/
	public Buff :number[]=[];
	/**玩家称号*/
	public MissionLv :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.StatueId=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.Rank=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.Exp=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.UnlockLv=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			
			var ss :string[] = strs[5].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Buff.push(parseInt(ss[i]));
			}
		}
		
		if(str[6]!=null)
		{
			this.MissionLv=parseInt(strs[6]);
		}
	}


	public create():StatueRankExpTbl
	{
		return new StatueRankExpTbl();
	}
}