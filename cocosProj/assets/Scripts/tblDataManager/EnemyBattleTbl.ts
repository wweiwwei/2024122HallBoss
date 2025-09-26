import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class EnemyBattleTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**排名*/
	public Rank :number;
	/**金币奖励*/
	public Coin :number;
	/**钻石奖励*/
	public Diamond :number;
	/**道具奖励*/
	public Item :number[]=[];
	/**宝箱奖励*/
	public Chest :number[]=[];
	/**积分*/
	public score :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.Rank=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.Coin=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.Diamond=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			
			var ss :string[] = strs[4].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Item.push(parseInt(ss[i]));
			}
		}
		
		if(str[5]!=null)
		{
			
			var ss :string[] = strs[5].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Chest.push(parseInt(ss[i]));
			}
		}
		
		if(str[6]!=null)
		{
			this.score=parseInt(strs[6]);
		}
	}


	public create():EnemyBattleTbl
	{
		return new EnemyBattleTbl();
	}
}