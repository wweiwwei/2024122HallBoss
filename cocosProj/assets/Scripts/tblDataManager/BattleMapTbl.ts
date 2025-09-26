import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class BattleMapTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**怪物组合*/
	public Staff :number[]=[];
	/**楼层*/
	public Floor :number[]=[];
	/**建筑*/
	public Facility :number;
	/**金币奖励*/
	public Coin :number;
	/**钻石奖励*/
	public Diamond :number;
	/**道具奖励*/
	public Item :number[]=[];
	/**宝箱奖励*/
	public Chest :number[]=[];


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			
			var ss :string[] = strs[1].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Staff.push(parseInt(ss[i]));
			}
		}
		
		if(str[2]!=null)
		{
			
			var ss :string[] = strs[2].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Floor.push(parseInt(ss[i]));
			}
		}
		
		if(str[3]!=null)
		{
			this.Facility=parseInt(strs[3]);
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
		
		if(str[7]!=null)
		{
			
			var ss :string[] = strs[7].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Chest.push(parseInt(ss[i]));
			}
		}
	}


	public create():BattleMapTbl
	{
		return new BattleMapTbl();
	}
}