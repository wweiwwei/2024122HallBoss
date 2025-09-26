import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class MiniGameAwardTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**物品ID*/
	public Material :number[]=[];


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
				this.Material.push(parseInt(ss[i]));
			}
		}
	}


	public create():MiniGameAwardTbl
	{
		return new MiniGameAwardTbl();
	}
}