import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class SaleStationTechTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**主键，不可修改*/
	public id :number;
	/**职业类型*/
	public jobType :number;
	/**科技名称*/
	public name :string;
	/**科技名称*/
	public text :string;
	/**图片资源*/
	public img :string;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.jobType=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.name=strs[2];
		}
		
		if(str[3]!=null)
		{
			this.text=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.img=strs[4];
		}
	}


	public create():SaleStationTechTbl
	{
		return new SaleStationTechTbl();
	}
}