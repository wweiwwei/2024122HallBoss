import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class AncientTreePeriodTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**成长期*/
	public period :number;
	/**图片*/
	public img :string;
	/**等级名称*/
	public name :string;
	/**等级名称*/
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
			this.period=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.img=strs[2];
		}
		
		if(str[3]!=null)
		{
			this.name=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.text=strs[4];
		}
	}


	public create():AncientTreePeriodTbl
	{
		return new AncientTreePeriodTbl();
	}
}