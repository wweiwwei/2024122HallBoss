import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class EmployeePrefixTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**属性类型*/
	public propertyType :number;
	/**质量区间*/
	public qualityRequire :number;
	/**前缀*/
	public prefix :string;
	/**前缀*/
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
			this.propertyType=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.qualityRequire=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.prefix=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.text=strs[4];
		}
	}


	public create():EmployeePrefixTbl
	{
		return new EmployeePrefixTbl();
	}
}