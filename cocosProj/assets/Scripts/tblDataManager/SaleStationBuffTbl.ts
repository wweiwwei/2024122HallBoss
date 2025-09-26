import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class SaleStationBuffTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**主键，可以随便改*/
	public id :number;
	/**Buff类型*/
	public buffType :number;
	/**数值显示类型*/
	public valueType :number;
	/**默认Buff描述*/
	public buffText :string;
	/**默认Buff描述*/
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
			this.buffType=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.valueType=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.buffText=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.text=strs[4];
		}
	}


	public create():SaleStationBuffTbl
	{
		return new SaleStationBuffTbl();
	}
}