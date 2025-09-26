import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class MineBattleMapTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**名称*/
	public Name :string;
	/**名称*/
	public text :string;
	/**解锁层数*/
	public UnlockFloor :number[]=[];
	/**权重*/
	public Weight :number;
	/**层数*/
	public Guard :number;
	/**怪物组合*/
	public Staff :number[]=[];
	/**金币奖励*/
	public Coin :number;
	/**钻石奖励*/
	public Diamond :number;
	/**道具奖励*/
	public Item :number[]=[];
	/**宝箱奖励*/
	public Chest :number[]=[];
	/**积分*/
	public Point :number;
	/**体力消耗*/
	public PowerCost :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.Name=strs[1];
		}
		
		if(str[2]!=null)
		{
			this.text=strs[2];
		}
		
		if(str[3]!=null)
		{
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.UnlockFloor.push(parseInt(ss[i]));
			}
		}
		
		if(str[4]!=null)
		{
			this.Weight=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.Guard=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			
			var ss :string[] = strs[6].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Staff.push(parseInt(ss[i]));
			}
		}
		
		if(str[7]!=null)
		{
			this.Coin=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			this.Diamond=parseInt(strs[8]);
		}
		
		if(str[9]!=null)
		{
			
			var ss :string[] = strs[9].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Item.push(parseInt(ss[i]));
			}
		}
		
		if(str[10]!=null)
		{
			
			var ss :string[] = strs[10].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Chest.push(parseInt(ss[i]));
			}
		}
		
		if(str[11]!=null)
		{
			this.Point=parseInt(strs[11]);
		}
		
		if(str[12]!=null)
		{
			this.PowerCost=parseInt(strs[12]);
		}
	}


	public create():MineBattleMapTbl
	{
		return new MineBattleMapTbl();
	}
}