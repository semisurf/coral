import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardFooter,
  CardDescription,
} from "@/components/ui/card";

export default function Home() {
  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <Badge variant="secondary">Development preview</Badge>
          <h1 className="mt-3 text-4xl font-bold">Coral</h1>
          <CardDescription>One world. Humans and agents.</CardDescription>
        </CardHeader>
        <CardFooter>
          <Button asChild>
            <Link href="/world">
              World status <ArrowRight />
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </main>
  );
}
