import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class WarOrderTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**id*/
	public id :number;
	/**名称*/
	public Name :string;
	/**类型*/
	public WarOrderType :number;
	/**等级*/
	public Lv :number;
	/**达成条件*/
	public Condition :number[]=[];
	/**奖励*/
	public Reward :number[]=[];
	/**描述*/
	public Description :string;
	/**描述*/
	public text :string;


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
			this.WarOrderType=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.Lv=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			
			var ss :string[] = strs[4].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Condition.push(parseInt(ss[i]));
			}
		}
		
		if(str[5]!=null)
		{
			
			var ss :string[] = strs[5].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Reward.push(parseInt(ss[i]));
			}
		}
		
		if(str[6]!=null)
		{
			this.Description=strs[6];
		}
		
		if(str[7]!=null)
		{
			this.text=strs[7];
		}
	}


	public create():WarOrderTbl
	{
		return new WarOrderTbl();
	}
}