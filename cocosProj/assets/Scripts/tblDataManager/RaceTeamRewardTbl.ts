import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class RaceTeamRewardTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**称号等级*/
	public Level :number;
	/**团队积分*/
	public TeamPoint :number[]=[];
	/**这一档奖励个人积分需求*/
	public PersonPointRequire :number;
	/**金币*/
	public Coin :number;
	/**钻石*/
	public Diamond :number;
	/**物品*/
	public Item :number[]=[];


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
			
			var ss :string[] = strs[2].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.TeamPoint.push(parseInt(ss[i]));
			}
		}
		
		if(str[3]!=null)
		{
			this.PersonPointRequire=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.Coin=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.Diamond=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			
			var ss :string[] = strs[6].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Item.push(parseInt(ss[i]));
			}
		}
	}


	public create():RaceTeamRewardTbl
	{
		return new RaceTeamRewardTbl();
	}
}