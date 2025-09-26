import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class SmallTreasuryTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**商品*/
	public item :number[]=[];
	/**权重*/
	public weight :number;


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
				this.item.push(parseInt(ss[i]));
			}
		}
		
		if(str[2]!=null)
		{
			this.weight=parseInt(strs[2]);
		}
	}


	public create():SmallTreasuryTbl
	{
		return new SmallTreasuryTbl();
	}
}