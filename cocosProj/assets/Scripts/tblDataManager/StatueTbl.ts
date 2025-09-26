import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class StatueTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**神像等级*/
	public level :number;
	/**升级所需金币*/
	public coin :number;
	/**升级所需物品*/
	public items :number[]=[];
	/**升级所需称号等级*/
	public StatueLevel :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.level=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.coin=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.items.push(parseInt(ss[i]));
			}
		}
		
		if(str[4]!=null)
		{
			this.StatueLevel=parseInt(strs[4]);
		}
	}


	public create():StatueTbl
	{
		return new StatueTbl();
	}
}