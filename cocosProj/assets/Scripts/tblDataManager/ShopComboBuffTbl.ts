import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class ShopComboBuffTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**名称*/
	public Name :string;
	/**类型*/
	public BuffEffect :number[]=[];
	/**描述*/
	public Description :string;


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
			
			var ss :string[] = strs[2].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.BuffEffect.push(parseInt(ss[i]));
			}
		}
		
		if(str[3]!=null)
		{
			this.Description=strs[3];
		}
	}


	public create():ShopComboBuffTbl
	{
		return new ShopComboBuffTbl();
	}
}