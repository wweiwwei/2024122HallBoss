import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class SaleStationJobTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**主键，可以随便改*/
	public id :number;
	/**职业类型*/
	public jobType :number;
	/**最低需求属性*/
	public propertyRequire :number;
	/**任命Buff*/
	public jobBuff :number[]=[];
	/**属性Buff*/
	public propertyBuff :number[]=[];
	/**属性步长*/
	public propertyStep :number;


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
			this.propertyRequire=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.jobBuff.push(parseInt(ss[i]));
			}
		}
		
		if(str[4]!=null)
		{
			
			var ss :string[] = strs[4].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.propertyBuff.push(parseInt(ss[i]));
			}
		}
		
		if(str[5]!=null)
		{
			this.propertyStep=parseInt(strs[5]);
		}
	}


	public create():SaleStationJobTbl
	{
		return new SaleStationJobTbl();
	}
}