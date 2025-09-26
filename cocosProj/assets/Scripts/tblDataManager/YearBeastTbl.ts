import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class YearBeastTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**菜谱需求*/
	public Need :number[]=[];
	/**金币奖励*/
	public Coin :number;
	/**钻石奖励*/
	public Diamond :number;
	/**道具奖励*/
	public Item :number[]=[];
	/**宝箱奖励*/
	public Chest :number[]=[];
	/**时间显示*/
	public Limit :number;
	/**第几次任务*/
	public Times :number;
	/**玩家等级*/
	public Level :number;
	/**怪物组合*/
	public Staff :number[]=[];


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
				this.Need.push(parseInt(ss[i]));
			}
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
			this.Limit=parseInt(strs[6]);
		}
		
		if(str[7]!=null)
		{
			this.Times=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			this.Level=parseInt(strs[8]);
		}
		
		if(str[9]!=null)
		{
			
			var ss :string[] = strs[9].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Staff.push(parseInt(ss[i]));
			}
		}
	}


	public create():YearBeastTbl
	{
		return new YearBeastTbl();
	}
}