"use client";

import { Users, Package, Map, MessageSquare, IndianRupee } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function StatsCard({ title, value, icon: Icon, description }: { title: string, value: string, icon: any, description: string }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}

export default function Page() {
  return (
    <div className="flex flex-col gap-4 p-4 md:gap-8 md:p-8">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <div className="flex items-center space-x-2">
          {/* Date Range Picker Could Go Here */}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Revenue"
          value="₹45,23,000"
          icon={IndianRupee}
          description="+20.1% from last month"
        />
        <StatsCard
          title="Active Enquiries"
          value="+235"
          icon={MessageSquare}
          description="+180 last hour"
        />
        <StatsCard
          title="Active Tours"
          value="12"
          icon={Map}
          description="Currently live on site"
        />
        <StatsCard
          title="Total Bookings"
          value="573"
          icon={Users}
          description="+201 since last week"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <div className="col-span-4">
          {/* Main Chart could go here */}
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Overview</CardTitle>
            </CardHeader>
            <CardContent className="pl-2">
              <div className="h-[200px] flex items-center justify-center text-muted-foreground">
                Chart Placeholder
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="col-span-3">
          {/* Recent Enquiries List */}
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Recent Enquiries</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-8">
                <div className="flex items-center">
                  <div className="space-y-1">
                    <p className="text-sm font-medium leading-none">Rahul Sharma</p>
                    <p className="text-sm text-muted-foreground">rahul.s@example.com</p>
                  </div>
                  <div className="ml-auto font-medium">Umrah Package</div>
                </div>
                <div className="flex items-center">
                  <div className="space-y-1">
                    <p className="text-sm font-medium leading-none">Priya Patel</p>
                    <p className="text-sm text-muted-foreground">priya.p@example.com</p>
                  </div>
                  <div className="ml-auto font-medium">Dubai Tour</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
